export interface Timing {
  bpm: number
  notesPerBeat: number
  loop: boolean
  click: boolean
}

export const BPM_RANGE = { low: 40, high: 240 }
export const BEATS_PER_BAR = 4

export interface Output {
  note: (midi: number, time: number, length: number) => void
  click: (time: number, accent: boolean) => void
}

/**
 * Works out when each note and click falls, up the pitches and back down. It
 * only does arithmetic on times, so sound can be queued ahead of when it's
 * heard and stay steady while the page is busy.
 */
export class Scheduler {
  private readonly path: number[]
  private readonly timing: () => Timing
  private readonly output: Output
  private step = 0
  private beat = 0
  private countIn: number
  private next: number
  /** Position inside the current beat, and the timing that beat started with. */
  private part = 0
  private current: Timing
  private end: number | null = null

  /** `timing` is read again on every beat, so changes land musically instead of mid-beat. */
  constructor(pitches: readonly number[], timing: () => Timing, output: Output, startTime: number) {
    this.path = [...pitches, ...pitches.slice(0, -1).reverse()]
    this.timing = timing
    this.output = output
    this.next = startTime
    this.current = { ...timing() }
    this.countIn = this.current.click ? BEATS_PER_BAR : 0
  }

  /** When the last note has had its full length, or null while there is more to play. */
  get endTime(): number | null {
    return this.end
  }

  /** Queues everything that starts before `until`. */
  advance(until: number): void {
    while (this.end === null && this.next < until) {
      if (this.part === 0) this.startBeat()
      const beatLength = 60 / this.current.bpm
      if (this.countIn > 0) {
        this.countIn--
        this.next += beatLength
        continue
      }
      this.playStep(beatLength / this.current.notesPerBeat)
    }
  }

  private startBeat() {
    this.current = { ...this.timing() }
    if (this.current.click || this.countIn > 0) this.output.click(this.next, this.beat % BEATS_PER_BAR === 0)
    this.beat++
  }

  private playStep(length: number) {
    const last = this.path.length - 1
    // The lowest note ends one trip and starts the next, so a loop plays it once.
    if (this.step === last && this.timing().loop) this.step = 0
    this.output.note(this.path[this.step]!, this.next, length)
    this.next += length
    this.part = (this.part + 1) % this.current.notesPerBeat
    if (this.step === last) this.end = this.next
    this.step++
  }
}
