import { renderClick } from './click'
import { renderGuitar } from './guitar'

/** How far ahead sound is queued, and how often. The gap covers short stalls on a busy page. */
const QUEUE_AHEAD = 0.15
const QUEUE_EVERY_MS = 30
const START_DELAY = 0.08
/** Long enough for the last note to die away. */
const REST_AFTER_MS = 4000

/** Decides when things sound. Asked over and over to queue whatever starts before a given time. */
export interface Source {
  advance: (until: number) => void
  /** When everything has finished, or null while there is more to play. */
  readonly endTime: number | null
}

/** What a source can play. Times are in seconds on the audio clock. */
export interface Output {
  /** One note, or several together. */
  note: (pitches: number[], time: number, length: number) => void
  click: (time: number, accent: boolean) => void
}

/** What is being heard. `place` is one spot on the neck; without it, it's every spot with those pitches. */
export interface Heard {
  pitches: number[]
  place?: string
}

export interface PlaybackEvents {
  /** Called as each note is heard, and with null when a rest begins. */
  onHeard: (heard: Heard | null) => void
  onEnd: () => void
}

/** 0 to 100 each. */
export interface Volume {
  notes: number
  click: number
}

/** Loudness is heard on a curve, so a slider's halfway point should be well under half the signal. */
const gainFor = (volume: number, loudest: number): number => (volume / 100) ** 2 * loudest
const LOUDEST: Volume = { notes: 1.1, click: 0.82 }
const CHANNELS = ['notes', 'click'] as const

interface Mixer {
  context: AudioContext
  channels: Record<keyof Volume, GainNode>
}

interface Playback {
  /** Everything this run plays goes through these, so stopping silences what is already queued. */
  buses: Buses
  timer: ReturnType<typeof setInterval>
  frame: number
}

type Buses = Record<keyof Volume, GainNode>

/** Turns times into sound. One per page. */
export class Player {
  private mixer: Mixer | null = null
  private volume: Volume = { notes: 0, click: 0 }
  /** Every sound is made once and kept. */
  private readonly sounds = new Map<string, AudioBuffer>()
  private playback: Playback | null = null
  /** Goes up on every start and stop, so a start that was still waiting for the browser can tell it's out of date. */
  private run = 0
  private rest: ReturnType<typeof setTimeout> | undefined

  setVolume(volume: Volume): void {
    this.volume = volume
    if (!this.mixer) return
    const { context, channels } = this.mixer
    for (const channel of CHANNELS) {
      channels[channel].gain.setTargetAtTime(gainFor(volume[channel], LOUDEST[channel]), context.currentTime, 0.02)
    }
  }

  /** Browsers only allow sound after a click, tap or key press, so this must be called from one. */
  private async wake(): Promise<Mixer> {
    clearTimeout(this.rest)
    this.mixer ??= this.createMixer()
    const { context } = this.mixer
    if (context.state !== 'running') await context.resume()
    return this.mixer
  }

  /**
   * Hands the sound back to the device once nothing has played for a while.
   * Otherwise a phone treats the app as still playing, which keeps the
   * player's own music paused and uses battery.
   */
  private restSoon(): void {
    clearTimeout(this.rest)
    this.rest = setTimeout(() => {
      if (!this.playback) void this.mixer?.context.suspend()
    }, REST_AFTER_MS)
  }

  private createMixer(): Mixer {
    const context = new AudioContext()
    // Only there to catch peaks, so notes and clicks don't duck each other at normal volume.
    const limiter = new DynamicsCompressorNode(context, { threshold: -1, knee: 0, ratio: 20, attack: 0.001, release: 0.08 })
    limiter.connect(context.destination)
    const channel = (name: keyof Volume) => {
      const gain = new GainNode(context, { gain: gainFor(this.volume[name], LOUDEST[name]) })
      gain.connect(limiter)
      return gain
    }
    const channels = { notes: channel('notes'), click: channel('click') }
    // Without this, an iPhone's silent switch also mutes web pages that make music.
    const { audioSession } = navigator as { audioSession?: { type: string } }
    if (audioSession) audioSession.type = 'playback'
    return { context, channels }
  }

  private sound(context: AudioContext, key: string, render: (sampleRate: number) => Float32Array<ArrayBuffer>): AudioBuffer {
    const ready = this.sounds.get(key)
    if (ready) return ready
    const samples = render(context.sampleRate)
    const buffer = context.createBuffer(1, samples.length, context.sampleRate)
    buffer.copyToChannel(samples, 0)
    this.sounds.set(key, buffer)
    return buffer
  }

  private guitar = (context: AudioContext, midi: number) => this.sound(context, `guitar ${midi}`, (rate) => renderGuitar(midi, rate))

  /** Plays one note and lets it ring. */
  async pluck(midi: number): Promise<void> {
    const { context, channels } = await this.wake()
    playSound(context, this.guitar(context, midi), channels.notes, context.currentTime)
    this.restSoon()
  }

  async start(createSource: (output: Output, startTime: number) => Source, { onHeard, onEnd }: PlaybackEvents): Promise<void> {
    this.stop()
    const run = ++this.run
    const { context, channels } = await this.wake()
    if (run !== this.run) return

    const bus = (to: AudioNode) => {
      const gain = new GainNode(context)
      gain.connect(to)
      return gain
    }
    const buses: Buses = { notes: bus(channels.notes), click: bus(channels.click) }

    const queued: { heard: Heard; from: number; to: number }[] = []
    const remember = (heard: Heard, time: number, length: number) => queued.push({ heard, from: time, to: time + length })

    const source = createSource(
      {
        note: (pitches, time, length) => {
          // Each note fades as the next begins, like one finger moving to the next fret.
          const level = pitches.length > 1 ? 0.7 : 1
          for (const midi of pitches) playSound(context, this.guitar(context, midi), buses.notes, time, { length, fade: 0.06, level })
          remember({ pitches }, time, length)
        },
        click: (time, accent) => {
          const buffer = this.sound(context, accent ? 'accent' : 'click', (rate) => renderClick(accent, rate))
          playSound(context, buffer, buses.click, time)
        },
      },
      context.currentTime + START_DELAY,
    )

    const queue = () => source.advance(context.currentTime + QUEUE_AHEAD)
    queue()

    let shown: Heard | null = null
    const watch = () => {
      // Sound reaches the ear a little after the clock says it was played.
      const now = context.currentTime - (context.outputLatency || 0)
      while (queued[1] && queued[1].from <= now) queued.shift()
      const first = queued[0]
      const heard = first && first.from <= now && now < first.to ? first.heard : null
      if (heard !== shown) onHeard((shown = heard))
      if (source.endTime !== null && now >= source.endTime) {
        this.stop(false)
        onEnd()
        return
      }
      if (this.playback) this.playback.frame = requestAnimationFrame(watch)
    }
    this.playback = { buses, timer: setInterval(queue, QUEUE_EVERY_MS), frame: requestAnimationFrame(watch) }
  }

  /** `cut` silences what is still ringing. Without it, the last note dies away on its own. */
  stop(cut = true): void {
    this.run++
    if (!this.playback || !this.mixer) return
    const { context } = this.mixer
    const { buses, timer, frame } = this.playback
    this.playback = null
    this.restSoon()
    clearInterval(timer)
    cancelAnimationFrame(frame)
    if (cut) {
      const all = Object.values(buses)
      for (const bus of all) bus.gain.setTargetAtTime(0, context.currentTime, 0.015)
      setTimeout(() => all.forEach((bus) => bus.disconnect()), 200)
    }
  }
}

interface PlayOptions {
  /** Seconds before it starts to fade. Left out, it plays to its own end. */
  length?: number
  /** How gently it fades. */
  fade?: number
  level?: number
}

function playSound(context: AudioContext, buffer: AudioBuffer, to: AudioNode, time: number, { length, fade = 0.05, level = 1 }: PlayOptions = {}) {
  const source = new AudioBufferSourceNode(context, { buffer })
  const gain = new GainNode(context, { gain: level })
  source.connect(gain).connect(to)
  source.start(time)
  if (length === undefined) return
  gain.gain.setValueAtTime(level, time + length)
  gain.gain.setTargetAtTime(0, time + length, fade)
  source.stop(time + length + fade * 8)
}
