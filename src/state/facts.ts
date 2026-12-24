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

/** Raise this when a kind of fact is added, so browsers fetch the ones an older version had to skip. */
export const FACT_KINDS = 1

const RATINGS: readonly unknown[] = ['lost', 'close', 'ideas'] satisfies Rating[]
const RESULTS: readonly unknown[] = ['missed', 'close', 'good'] satisfies Result[]

const isAmount = (value: unknown): boolean => typeof value === 'number' && Number.isFinite(value) && value >= 0

export function isFact(value: unknown): value is Fact {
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

/** Two facts with the same key are the same fact. */
export const keyOf = ({ at, type, id }: Fact): string => `${at} ${type} ${id}`
