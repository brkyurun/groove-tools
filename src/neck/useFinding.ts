import { useMemo, useState } from 'react'
import { isInShape, type NeckNote } from '../state/explorer'
import type { Shape } from '../theory/shapes'
import { type Spot, spotId } from './FindNeck'

/** Keeps track of looking for a set of notes: what's found, what was wrong, and how much help it took. */
export function useFinding(targets: readonly NeckNote[], startAt: number) {
  const wanted = useMemo(() => new Map(targets.map((n) => [spotId(n), n])), [targets])
  const [found, setFound] = useState<Map<string, NeckNote>>(new Map())
  const [missed, setMissed] = useState<Spot | null>(null)
  /** Tapping the same wrong spot twice is one mistake. */
  const [wrong, setWrong] = useState<ReadonlySet<string>>(new Set())
  const [hints, setHints] = useState(0)
  const [lookAt, setLookAt] = useState(startAt)

  const add = (note: NeckNote) => setFound((f) => new Map(f).set(spotId(note), note))

  return {
    found,
    missed,
    lookAt,
    hints,
    wrong: wrong.size,
    left: wanted.size - found.size,
    tap: (spot: Spot) => {
      const note = wanted.get(spotId(spot))
      if (note) add(note)
      else setWrong((w) => new Set(w).add(spotId(spot)))
      setMissed(note ? null : spot)
    },
    showOne: () => {
      const next = [...wanted.values()].find((n) => !found.has(spotId(n)))
      if (!next) return
      add(next)
      setHints((h) => h + 1)
      // On a phone it may be off-screen.
      setLookAt(next.fret)
      setMissed(null)
    },
  }
}

/** Says what a wrong tap was, since that's worth knowing too. Pass a shape if only notes inside it count. */
export function aboutMissed(missed: Spot, notes: readonly NeckNote[], shape?: Shape): string {
  const note = notes.find((n) => n.string === missed.string && n.fret === missed.fret)
  if (!note) return 'That note is outside the scale.'
  const what = `That one is ${note.name}, the ${note.degree}`
  return shape && !isInShape(shape, note) ? `${what}, but outside this shape.` : `${what}.`
}
