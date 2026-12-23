import { renderClick } from './click'
import { renderPluck } from './pluck'
import { Scheduler, type Timing } from './scheduler'

/** How far ahead sound is queued, and how often. The gap covers short stalls on a busy page. */
const QUEUE_AHEAD = 0.15
const QUEUE_EVERY_MS = 30
const START_DELAY = 0.08

/** 0 to 100 each. */
export interface Volume {
  notes: number
  click: number
}

/** Loudness is heard on a curve, so a slider's halfway point should be well under half the signal. */
const gainFor = (volume: number, loudest: number): number => (volume / 100) ** 2 * loudest
const LOUDEST_NOTES = 0.95
const LOUDEST_CLICK = 0.9

interface Mixer {
  context: AudioContext
  notes: GainNode
  click: GainNode
}

interface Playback {
  /** Everything this run plays goes through these, so stopping silences what is already queued. */
  buses: GainNode[]
  timer: ReturnType<typeof setInterval>
  frame: number
}

export interface PlaybackEvents {
  /** Called as each note is heard. */
  onNote: (midi: number) => void
  onEnd: () => void
}

/** Turns note and click times into sound. One per page. */
export class Player {
  private mixer: Mixer | null = null
  private volume: Volume = { notes: 0, click: 0 }
  /** Rendered sounds: notes by MIDI number, and the two clicks. */
  private readonly sounds = new Map<number | 'accent' | 'beat', AudioBuffer>()
  private playback: Playback | null = null
  /** Goes up on every start and stop, so a start that was still waiting for the browser can tell it's out of date. */
  private run = 0

  setVolume(volume: Volume): void {
    this.volume = volume
    if (!this.mixer) return
    const { context, notes, click } = this.mixer
    notes.gain.setTargetAtTime(gainFor(volume.notes, LOUDEST_NOTES), context.currentTime, 0.02)
    click.gain.setTargetAtTime(gainFor(volume.click, LOUDEST_CLICK), context.currentTime, 0.02)
  }

  /** Browsers only allow sound after a click, tap or key press, so this must be called from one. */
  private async wake(): Promise<Mixer> {
    this.mixer ??= this.createMixer()
    const { context } = this.mixer
    if (context.state !== 'running') await context.resume()
    return this.mixer
  }

  private createMixer(): Mixer {
    const context = new AudioContext()
    // Only there to catch peaks when the sliders are high. At the default volume, notes and
    // click together stay below the threshold, so neither one ducks the other.
    const limiter = new DynamicsCompressorNode(context, { threshold: -1, knee: 0, ratio: 20, attack: 0.001, release: 0.08 })
    limiter.connect(context.destination)
    const notes = new GainNode(context, { gain: gainFor(this.volume.notes, LOUDEST_NOTES) })
    const click = new GainNode(context, { gain: gainFor(this.volume.click, LOUDEST_CLICK) })
    notes.connect(limiter)
    click.connect(limiter)
    // Without this, an iPhone's silent switch also mutes web pages that make music.
    const { audioSession } = navigator as { audioSession?: { type: string } }
    if (audioSession) audioSession.type = 'playback'
    return { context, notes, click }
  }

  private sound(context: AudioContext, key: number | 'accent' | 'beat'): AudioBuffer {
    const ready = this.sounds.get(key)
    if (ready) return ready
    const { sampleRate } = context
    const samples = typeof key === 'number' ? renderPluck(key, sampleRate) : renderClick(key === 'accent', sampleRate)
    const buffer = context.createBuffer(1, samples.length, sampleRate)
    buffer.copyToChannel(samples, 0)
    this.sounds.set(key, buffer)
    return buffer
  }

  /** Plays one note and lets it ring. */
  async pluck(midi: number): Promise<void> {
    const { context, notes } = await this.wake()
    const source = new AudioBufferSourceNode(context, { buffer: this.sound(context, midi) })
    source.connect(notes)
    source.start()
  }

  async start(pitches: readonly number[], timing: () => Timing, { onNote, onEnd }: PlaybackEvents): Promise<void> {
    this.stop()
    const run = ++this.run
    const { context, notes, click } = await this.wake()
    if (run !== this.run) return

    const noteBus = new GainNode(context)
    const clickBus = new GainNode(context)
    noteBus.connect(notes)
    clickBus.connect(click)
    const heard: { midi: number; time: number }[] = []

    const scheduler = new Scheduler(
      pitches,
      timing,
      {
        note: (midi, time, length) => {
          this.queueNote(context, noteBus, midi, time, length)
          heard.push({ midi, time })
        },
        click: (time, accent) => this.queueClick(context, clickBus, time, accent),
      },
      context.currentTime + START_DELAY,
    )

    const queue = () => scheduler.advance(context.currentTime + QUEUE_AHEAD)
    queue()

    const watch = () => {
      // Sound reaches the ear a little after the clock says it was played.
      const now = context.currentTime - (context.outputLatency || 0)
      let latest: number | null = null
      while (heard[0] && heard[0].time <= now) latest = heard.shift()!.midi
      if (latest !== null) onNote(latest)
      if (scheduler.endTime !== null && now >= scheduler.endTime) {
        this.stop(false)
        onEnd()
        return
      }
      if (this.playback) this.playback.frame = requestAnimationFrame(watch)
    }
    this.playback = { buses: [noteBus, clickBus], timer: setInterval(queue, QUEUE_EVERY_MS), frame: requestAnimationFrame(watch) }
  }

  /** `cut` silences what is still ringing. Without it, the last note dies away on its own. */
  stop(cut = true): void {
    this.run++
    if (!this.playback || !this.mixer) return
    const { context } = this.mixer
    const { buses, timer, frame } = this.playback
    this.playback = null
    clearInterval(timer)
    cancelAnimationFrame(frame)
    if (cut) {
      for (const bus of buses) bus.gain.setTargetAtTime(0, context.currentTime, 0.015)
      setTimeout(() => buses.forEach((bus) => bus.disconnect()), 200)
    }
  }

  /** Each note fades as the next begins, like one finger moving to the next fret. */
  private queueNote(context: AudioContext, bus: AudioNode, midi: number, time: number, length: number) {
    const fade = new GainNode(context)
    const source = new AudioBufferSourceNode(context, { buffer: this.sound(context, midi) })
    source.connect(fade).connect(bus)
    fade.gain.setValueAtTime(1, time + length)
    fade.gain.setTargetAtTime(0, time + length, 0.06)
    source.start(time)
    source.stop(time + length + 0.5)
  }

  private queueClick(context: AudioContext, bus: AudioNode, time: number, accent: boolean) {
    const source = new AudioBufferSourceNode(context, { buffer: this.sound(context, accent ? 'accent' : 'beat') })
    source.connect(bus)
    source.start(time)
  }
}
