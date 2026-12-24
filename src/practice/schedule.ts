import type { Fact } from '../state/progress'
import { dayOf } from './days'

/** Days until something comes back, longer each time it's remembered. */
export const INTERVALS = [1, 3, 7, 14, 30] as const

export interface Standing {
  /** Times in a row it was remembered, up to the length of `INTERVALS`. */
  step: number
  /** The day it's next due, or null if it has never been tried. */
  due: number | null
  lastDay: number | null
}

const isRecall = (fact: Fact, id: string): fact is Extract<Fact, { type: 'recall' }> => fact.type === 'recall' && fact.id === id

/** Works out where something stands from everything that happened with it. */
export function standing(facts: readonly Fact[], id: string): Standing {
  const history = facts.filter((f) => isRecall(f, id)).sort((a, b) => a.at.localeCompare(b.at))
  let step = 0
  let due: number | null = null
  let lastDay: number | null = null
  for (const { at, result } of history) {
    const day = dayOf(at)
    // Doing the same thing again on the same day is practice, not proof that it stuck.
    const isFirstToday = day !== lastDay
    if (result === 'missed') step = 0
    else if (result === 'good' && isFirstToday) step = Math.min(step + 1, INTERVALS.length)
    due = day + INTERVALS[Math.max(0, step - 1)]!
    lastDay = day
  }
  return { step, due, lastDay }
}

/** Wrong taps count once and hints twice, since a hint gives a whole answer away. */
export function grade(wrong: number, hints: number): 'missed' | 'close' | 'good' {
  const slips = wrong + hints * 2
  return slips === 0 ? 'good' : slips <= 2 ? 'close' : 'missed'
}
