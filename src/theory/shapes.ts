import { mod, type PitchClass } from './notes'
import type { Scale } from './scales'
import { fitsCaged, isAscending, type Tuning } from './tunings'

export const FRET_COUNT = 24
/** Beyond this many frets from lowest to highest, a shape is flagged as a wide stretch. */
export const COMFORTABLE_SPAN = 6
/** Shapes wider than this can't be played, so systems that need them are not offered. */
export const PLAYABLE_SPAN = 8

/**
 * box: pentatonic boxes. position: compact five-shape system (CAGED in
 * standard). three: three notes per string. full: no shapes.
 */
export type System = 'box' | 'position' | 'three' | 'full'

export interface Shape {
  /** 1-based. Shape 1 has the root on the lowest string. */
  number: number
  /** Which copy this is, counting up from the nut. */
  octave: number
  /** Frets on each string, lowest string first, ascending. */
  strings: readonly (readonly number[])[]
  low: number
  high: number
  /** CAGED letter, only where it is accurate. */
  letter: string | null
}

type Frets = number[][]

const pitchSet = (root: PitchClass, semitones: readonly number[]): Set<PitchClass> =>
  new Set(semitones.map((s) => mod(root + s, 12)))

/** Walks up the pitches from a fret on the lowest string, putting `count` notes on every string. */
function walk(tuning: Tuning, pitches: Set<PitchClass>, count: number, startFret: number): Frets {
  let pitch = tuning[0]! + startFret
  return tuning.map((open) => {
    const frets: number[] = []
    while (frets.length < count) {
      if (pitches.has(mod(pitch, 12))) frets.push(pitch - open)
      pitch++
    }
    return frets
  })
}

/**
 * Builds a compact position around a pentatonic box. Box notes that belong to
 * the scale stay put; every other scale note is placed once, on the string
 * where it sits closest to the hand.
 */
function fillBox(tuning: Tuning, scale: Scale, root: PitchClass, box: Frets): Frets {
  const pitches = pitchSet(root, scale.tones.map((t) => t.semitones))
  const result = box.map((frets, i) => frets.filter((f) => pitches.has(mod(tuning[i]! + f, 12))))
  const placed = new Set(result.flatMap((frets, i) => frets.map((f) => tuning[i]! + f)))

  const low = Math.min(...box.flat())
  const high = Math.max(...box.flat())
  // Seven-note scales may reach one fret past the box. Blues stays inside it.
  const reach = scale.tones.length >= 7 ? 1 : 0
  const from = tuning[0]! + box[0]![0]! - reach
  const to = tuning.at(-1)! + box.at(-1)!.at(-1)! + reach

  for (let pitch = from; pitch <= to; pitch++) {
    if (!pitches.has(mod(pitch, 12)) || placed.has(pitch)) continue
    const best = tuning
      .map((open, string) => {
        const fret = pitch - open
        const [first, last] = [box[string]![0]!, box[string]!.at(-1)!]
        return {
          string,
          fret,
          outsideBox: Math.max(0, low - fret, fret - high),
          outsideString: Math.max(0, first - fret, fret - last),
        }
      })
      .filter((c) => c.outsideBox <= 1 && c.outsideString <= 2)
      .sort(
        (a, b) =>
          a.outsideBox - b.outsideBox ||
          a.outsideString - b.outsideString ||
          result[a.string]!.length - result[b.string]!.length,
      )[0]
    if (!best) continue
    result[best.string]!.push(best.fret)
    placed.add(pitch)
  }

  return result.map((frets) => frets.sort((a, b) => a - b))
}

/** Frets of every shape in a system, one per starting tone. May run past the nut. */
function buildShapes(tuning: Tuning, scale: Scale, root: PitchClass, system: 'box' | 'position' | 'three'): Frets[] {
  const byThree = system === 'three'
  const semitones = byThree ? scale.tones.map((t) => t.semitones) : scale.frame.semitones
  const pitches = pitchSet(root, semitones)
  return semitones.map((offset) => {
    const walked = walk(tuning, pitches, byThree ? 3 : 2, mod(root + offset - tuning[0]!, 12))
    return byThree ? walked : fillBox(tuning, scale, root, walked)
  })
}

const span = (frets: Frets): number => Math.max(...frets.flat()) - Math.min(...frets.flat())

/**
 * The ways of dividing the neck that make sense for a scale and tuning.
 * 'full' always works. The key makes no difference: it only slides shapes along.
 */
export function systemsFor(scale: Scale, tuning: Tuning): System[] {
  // Asked for on every redraw, and it takes building every shape to answer.
  const key = `${scale.id} ${tuning.join()}`
  const known = systemsKnown.get(key)
  if (known) return known
  const systems = findSystems(scale, tuning)
  systemsKnown.set(key, systems)
  return systems
}

const systemsKnown = new Map<string, System[]>()

function findSystems(scale: Scale, tuning: Tuning): System[] {
  if (!isAscending(tuning)) return ['full']
  const candidates = scale.tones.length >= 7 ? (['position', 'three'] as const) : (['box'] as const)
  const playable = candidates.filter((system) =>
    buildShapes(tuning, scale, 0, system).every((frets) => span(frets) <= PLAYABLE_SPAN),
  )
  return [...playable, 'full']
}

/** Why only the full neck is offered, or null when shapes are available. */
export function shapeProblem(scale: Scale, tuning: Tuning): string | null {
  if (!isAscending(tuning)) return 'No shapes: each string needs to be tuned higher than the one below it.'
  if (systemsFor(scale, tuning).length === 1) return 'No shapes: this tuning would stretch them too far to play.'
  return null
}

export function systemLabel(system: System, tuning: Tuning): string {
  switch (system) {
    case 'box':
      return 'Boxes'
    case 'position':
      return fitsCaged(tuning) ? 'CAGED' : 'Positions'
    case 'three':
      return '3 per string'
    case 'full':
      return 'Full neck'
  }
}

/**
 * The open-position version of a shape that misses the nut by one fret. Notes
 * that would fall behind the nut move to the next string down, as players do.
 * Null when that isn't enough, or isn't needed.
 */
function atNut(tuning: Tuning, frets: Frets): Frets | null {
  if (Math.min(...frets.flat()) !== -1 || frets[0]!.includes(-1)) return null
  return frets.map((string, i) => {
    const above = frets[i + 1]
    const moved = above?.includes(-1) ? [tuning[i + 1]! - tuning[i]! - 1] : []
    return [...string.filter((f) => f >= 0), ...moved].sort((a, b) => a - b)
  })
}

/**
 * Every whole copy of every shape on the neck, ordered from the nut up.
 * Shapes that would run past the nut get an open-position version where possible,
 * and otherwise start an octave higher.
 */
export function shapesOnNeck(tuning: Tuning, scale: Scale, root: PitchClass, system: System): Shape[] {
  if (system === 'full' || !systemsFor(scale, tuning).includes(system)) return []

  const firstIndex = system === 'three' ? 0 : scale.frame.semitones.indexOf(scale.frame.first)
  const lettered = system === 'position' && fitsCaged(tuning)

  const shapes = buildShapes(tuning, scale, root, system).flatMap((frets, i, all) => {
    const lift = Math.min(...frets.flat()) < 0 ? 12 : 0
    const places = [lift, lift + 12].map((by) => frets.map((string) => string.map((f) => f + by)))
    const open = system === 'three' ? null : atNut(tuning, frets)
    const copies = (open ? [open, ...places] : places)
      .filter((strings) => Math.max(...strings.flat()) <= FRET_COUNT)
      .map((strings, octave): Shape => ({
        number: mod(i - firstIndex, all.length) + 1,
        octave,
        strings,
        low: Math.min(...strings.flat()),
        high: Math.max(...strings.flat()),
        letter: lettered ? scale.frame.letters[i]! : null,
      }))
    return copies
  })

  return shapes.sort((a, b) => a.strings[0]![0]! - b.strings[0]![0]! || a.low - b.low)
}

export const isWide = (shape: Shape): boolean => shape.high - shape.low > COMFORTABLE_SPAN
