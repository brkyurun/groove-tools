const DAY_MS = 86_400_000

/** Counts days as the player lives them: a new one starts at their midnight. */
export function dayOf(date: Date | string): number {
  const d = new Date(date)
  return Math.floor((d.getTime() - d.getTimezoneOffset() * 60_000) / DAY_MS)
}

/** Monday of the week a day is in. Day 0, 1 January 1970, was a Thursday. */
export const weekStart = (day: number): number => day - ((day + 3) % 7)
