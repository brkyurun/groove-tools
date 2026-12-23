import { routeBetween } from '../practice/tasks'
import { DEFAULT_SELECTION, explore, type Explorer, type NeckNote } from '../state/explorer'
import { accidentalText, mod } from '../theory/notes'
import { findScale } from '../theory/scales'
import type { Shape } from '../theory/shapes'
import type { Tuning } from '../theory/tunings'
import type { Lesson, Step } from './types'

/** Lessons use the four lowest, because they are the same distance apart on every evenly tuned guitar. */
export const LESSON_STRINGS = [0, 3] as const

/** The lesson's scale with home on the open lowest string, in the copy of its shape nearest the nut. */
export function lessonView({ scale, where = 1 }: Pick<Lesson, 'scale' | 'where'>, tuning: Tuning): Explorer {
  const shape = where === 'one-string' ? 1 : where
  const view = explore({ ...DEFAULT_SELECTION, root: mod(tuning[0]!, 12), scale: findScale(scale)!, tuning, shape, octave: 0 })
  if (where !== 'one-string') return view
  const notes = view.notes.filter((n) => n.string === 0 && n.fret <= 12)
  return { ...view, shapes: [], current: null, previous: null, next: null, notes, pitches: notes.map((n) => n.midi) }
}

/** Lessons that cross do it on the string where home sits at fret 2, so both shapes meet at home. */
const CROSSING = 2

export interface Crossing {
  to: Shape
  /** What to play, lowest first. */
  route: NeckNote[]
}

/** How a lesson gets from its shape into the next one. */
export function lessonCrossing(lesson: Pick<Lesson, 'crosses'>, view: Explorer): Crossing | null {
  if (!lesson.crosses) return null
  const route = routeBetween(view.notes, view.current!, view.next!, CROSSING)
  if (!route) throw new Error('These shapes cannot be joined')
  return { to: view.next!, route }
}

/** 'b3' as written in lessons becomes ♭3 as shown on the neck. */
export const showDegree = (degree: string): string =>
  degree.replace(/b/g, accidentalText(-1)).replace(/#/g, accidentalText(1))

/** Swaps {b3} for the name of that note in the player's tuning. */
export function fillNames(text: string, view: Explorer): string {
  return text.replace(/\{([b#]*\d)\}/g, (_, degree: string) => {
    const note = view.notes.find((n) => n.degree === showDegree(degree))
    if (!note) throw new Error(`{${degree}} is not in this scale`)
    return note.name
  })
}

export function findTargets(step: Extract<Step, { kind: 'find' }>, view: Explorer): NeckNote[] {
  const wanted = step.degrees.map(showDegree)
  const [first, last] = step.strings ?? LESSON_STRINGS
  const { from = 0, upTo } = step
  return view.notes.filter(
    (n) => n.string >= first && n.string <= last && n.fret >= from && n.fret <= upTo && wanted.includes(n.degree),
  )
}
