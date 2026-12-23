import type { Output, Source } from './player'
import { BEATS_PER_BAR } from './scheduler'

/** Clicks until it's stopped, louder on the first beat of every bar. Like `Scheduler`, it only does arithmetic on times. */
export class Metronome implements Source {
  readonly endTime = null
  private readonly bpm: () => number
  private readonly output: Pick<Output, 'click'>
  private beat = 0
  private next: number

  /** `bpm` is read again on every beat, so a new tempo lands on the beat. */
  constructor(bpm: () => number, output: Pick<Output, 'click'>, startTime: number) {
    this.bpm = bpm
    this.output = output
    this.next = startTime
  }

  advance(until: number): void {
    while (this.next < until) {
      this.output.click(this.next, this.beat % BEATS_PER_BAR === 0)
      this.next += 60 / this.bpm()
      this.beat++
    }
  }
}
