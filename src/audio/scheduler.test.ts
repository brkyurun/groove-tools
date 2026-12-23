import { describe, expect, it } from 'vitest'
import { Scheduler, type Timing } from './scheduler'

function run(timing: Timing, until: number, onAdvance?: (time: number) => void) {
  const notes: [number, number][] = []
  const clicks: [number, boolean][] = []
  const round = (t: number) => Math.round(t * 1000) / 1000
  const scheduler = new Scheduler(
    [40, 43, 45],
    () => timing,
    { note: ([midi], time) => notes.push([midi!, round(time)]), click: (time, accent) => clicks.push([round(time), accent]) },
    0,
  )
  for (let t = 0.1; t <= until + 0.1; t += 0.1) {
    onAdvance?.(t)
    scheduler.advance(Math.min(t, until))
  }
  return { notes, clicks, scheduler }
}

const plain: Timing = { bpm: 120, notesPerBeat: 2, loop: false, click: false }

describe('Scheduler', () => {
  it('plays up and back down once, evenly, then ends', () => {
    const { notes, clicks, scheduler } = run(plain, 10)
    expect(notes).toEqual([[40, 0], [43, 0.25], [45, 0.5], [43, 0.75], [40, 1]])
    expect(clicks).toEqual([])
    expect(scheduler.endTime).toBeCloseTo(1.25)
  })

  it('loops without repeating the top or bottom note', () => {
    const { notes, scheduler } = run({ ...plain, loop: true }, 2.5)
    expect(notes.map(([midi]) => midi)).toEqual([40, 43, 45, 43, 40, 43, 45, 43, 40, 43])
    expect(scheduler.endTime).toBeNull()
  })

  it('counts in one bar when the click is on, with clicks on the beat and accents on the bar', () => {
    const { notes, clicks } = run({ ...plain, click: true }, 10)
    expect(notes[0]).toEqual([40, 2])
    expect(clicks).toEqual([[0, true], [0.5, false], [1, false], [1.5, false], [2, true], [2.5, false], [3, false]])
  })

  it('applies tempo and note value changes on the next beat', () => {
    const timing = { ...plain, loop: true }
    const { notes } = run(timing, 2, (t) => {
      if (t > 0.65) Object.assign(timing, { bpm: 60, notesPerBeat: 1 })
    })
    expect(notes.map(([, time]) => time)).toEqual([0, 0.25, 0.5, 0.75, 1])
  })

  it('finishes the current trip when looping is switched off', () => {
    const timing = { ...plain, loop: true }
    const { notes, scheduler } = run(timing, 10, (t) => {
      if (t > 1.2) timing.loop = false
    })
    expect(notes.at(-1)).toEqual([40, 2])
    expect(scheduler.endTime).toBeCloseTo(2.25)
  })
})
