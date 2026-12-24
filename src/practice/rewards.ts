import type { Fact } from '../state/progress'
import { dayOf, weekStart } from './days'
import { standing } from './schedule'

/** Repeating the same thing on one day is worth a third the second time, and nothing after that. */
const SAME_DAY = [1, 1 / 3]
/** Lessons are worth redoing, but mostly for their own sake. */
const LESSON = [100, 30, 10]
const ROUTE = 20
const JAM = 20
/** Shorter than this, and it was only a listen. */
const JAM_SECONDS = 60

/**
 * What each fact earned, in order. The player's own ratings make no difference
 * here: they decide what comes back and when, so there's no reason to flatter.
 */
export function earnings(facts: readonly Fact[]): number[] {
  const ordered = [...facts].sort((a, b) => a.at.localeCompare(b.at))
  const times = new Map<string, number>()
  const count = (key: string) => {
    const n = times.get(key) ?? 0
    times.set(key, n + 1)
    return n
  }
  return ordered.map((fact, i) => {
    if (fact.type === 'lesson') return LESSON[count(`lesson ${fact.id}`)] ?? 0
    if (fact.type === 'jam' && fact.seconds < JAM_SECONDS) return 0
    // Any jam counts as the same thing, whatever the prompt.
    const share = SAME_DAY[count(`${dayOf(fact.at)} ${fact.type} ${fact.type === 'jam' ? '' : fact.id}`)] ?? 0
    return Math.round(share * worth(fact, ordered.slice(0, i)))
  })
}

function worth(fact: Exclude<Fact, { type: 'lesson' }>, before: Fact[]): number {
  if (fact.type === 'route') return ROUTE
  if (fact.type === 'jam') return JAM
  if (fact.result === 'missed') return 3
  // Remembering something after a long break is the hardest and most useful part.
  return fact.result === 'close' ? 8 : 10 + 5 * standing(before, fact.id).step
}

export const totalExp = (facts: readonly Fact[]): number => earnings(facts).reduce((a, b) => a + b, 0)

/** What was earned from this moment on. Comparing totals won't do: older facts can arrive from another device at any time. */
export function earnedSince(facts: readonly Fact[], start: string): number {
  const ordered = [...facts].sort((a, b) => a.at.localeCompare(b.at))
  const first = ordered.findIndex((f) => f.at >= start)
  return first < 0 ? 0 : earnings(ordered).slice(first).reduce((a, b) => a + b, 0)
}

export interface Level {
  level: number
  /** EXP into this level, and what the whole level takes. */
  into: number
  needed: number
}

export function levelFor(exp: number): Level {
  let level = 1
  let into = exp
  let needed = 100
  while (into >= needed) {
    into -= needed
    level++
    needed += 50
  }
  return { level, into, needed }
}

export interface Week {
  /** Monday to Sunday. */
  days: { day: number; done: boolean; isToday: boolean }[]
  done: number
}

/** Days with anything finished this week. A missed day costs nothing. */
export function thisWeek(facts: readonly Fact[], now: Date): Week {
  const active = new Set(facts.map((f) => dayOf(f.at)))
  const today = dayOf(now)
  const monday = weekStart(today)
  const days = Array.from({ length: 7 }, (_, i) => ({ day: monday + i, done: active.has(monday + i), isToday: monday + i === today }))
  return { days, done: days.filter((d) => d.done).length }
}
