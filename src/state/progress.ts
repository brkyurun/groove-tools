import { useState } from 'react'

export type Rating = 'lost' | 'close' | 'ideas'

/** How a recall went. The app works this out from the taps. */
export type Result = 'missed' | 'close' | 'good'

/**
 * Something that happened, never a total. Totals are worked out from these, so
 * progress from two devices can be combined without losing or doubling anything.
 */
export type Fact = {
  /** What it was about: a lesson, a thing to recall, a route or a prompt. */
  id: string
  /** When, as an ISO date and time. */
  at: string
} & (
  | { type: 'lesson'; rating: Rating }
  | { type: 'recall'; result: Result }
  | { type: 'route'; rating: Rating; bpm: number }
  | { type: 'jam'; rating: Rating; seconds: number }
)

/** A fact before it's given a time. */
export type Happening = Fact extends infer F ? (F extends Fact ? Omit<F, 'at'> : never) : never

const STORAGE_KEY = 'groove-tools-progress'
const RATINGS: readonly unknown[] = ['lost', 'close', 'ideas'] satisfies Rating[]
const RESULTS: readonly unknown[] = ['missed', 'close', 'good'] satisfies Result[]

const isAmount = (value: unknown): boolean => typeof value === 'number' && Number.isFinite(value) && value >= 0

function isFact(value: unknown): value is Fact {
  if (typeof value !== 'object' || value === null) return false
  const { type, id, at, rating, result, bpm, seconds } = value as Record<string, unknown>
  if (typeof id !== 'string' || typeof at !== 'string' || Number.isNaN(Date.parse(at))) return false
  switch (type) {
    case 'lesson':
      return RATINGS.includes(rating)
    case 'recall':
      return RESULTS.includes(result)
    case 'route':
      return RATINGS.includes(rating) && isAmount(bpm)
    case 'jam':
      return RATINGS.includes(rating) && isAmount(seconds)
    default:
      return false
  }
}

/** Keeps every fact that still makes sense and drops the rest. */
export function loadProgress(): Fact[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    return Array.isArray(saved) ? saved.filter(isFact) : []
  } catch {
    return []
  }
}

export function useProgress() {
  const [facts, setFacts] = useState(loadProgress)

  const record = (happening: Happening) => {
    // Read again first, in case another tab has added something.
    const next = [...loadProgress(), { ...happening, at: new Date().toISOString() } as Fact]
    setFacts(next)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      // Storage can be blocked or full. It still counts until the page closes.
    }
  }

  return { facts, record }
}

export const finishedLessons = (facts: readonly Fact[]): Set<string> =>
  new Set(facts.filter((f) => f.type === 'lesson').map((f) => f.id))
