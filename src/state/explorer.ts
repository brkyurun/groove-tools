import { formatNote, mod, type NoteName, type PitchClass } from '../theory/notes'
import { DEFAULT_SCALE, degreeLabel, rootNames, type Scale, spellScale } from '../theory/scales'
import { FRET_COUNT, type Shape, shapeProblem, shapesOnNeck, type System, systemsFor } from '../theory/shapes'
import { STANDARD, type Tuning } from '../theory/tunings'

/** What the player has asked for. May not be possible as is; `explore` settles it. */
export interface Selection {
  root: PitchClass
  /** Preferred spelling of a black-key root: 1 for F♯, -1 for G♭, null for whichever reads best. */
  accidental: 1 | -1 | null
  scale: Scale
  system: System
  shape: number
  octave: number
  tuning: Tuning
}

export const DEFAULT_SELECTION: Selection = {
  root: 9,
  accidental: null,
  scale: DEFAULT_SCALE,
  system: 'box',
  shape: 1,
  octave: 0,
  tuning: STANDARD,
}

export interface NeckNote {
  /** 0 is the lowest string. */
  string: number
  fret: number
  midi: number
  name: string
  degree: string
  isRoot: boolean
}

export interface Explorer {
  rootName: NoteName
  /** The other sensible spelling of the root, if there is one. */
  otherRootName: NoteName | null
  noteNames: string[]
  systems: System[]
  system: System
  shapes: Shape[]
  /** Null on the full neck. */
  current: Shape | null
  previous: Shape | null
  next: Shape | null
  notes: NeckNote[]
  /** What playback plays, lowest first: the shape's notes, or each pitch once on the full neck. */
  pitches: number[]
  problem: string | null
}

/** On the full neck, where there is no shape, every note counts. */
export const isInShape = (shape: Shape | null, note: Pick<NeckNote, 'string' | 'fret'>): boolean =>
  !shape || shape.strings[note.string]!.includes(note.fret)

const SYSTEM_FALLBACK: Record<System, System> = { box: 'position', position: 'box', three: 'box', full: 'full' }

/** Turns a selection into everything the screen shows, replacing choices that no longer exist with the nearest one. */
export function explore(selection: Selection): Explorer {
  const { root, scale, tuning } = selection

  const systems = systemsFor(scale, tuning)
  const system = systems.includes(selection.system)
    ? selection.system
    : systems.includes(SYSTEM_FALLBACK[selection.system])
      ? SYSTEM_FALLBACK[selection.system]
      : systems[0]!

  const shapes = shapesOnNeck(tuning, scale, root, system)
  const highestNumber = Math.max(0, ...shapes.map((s) => s.number))
  const number = Math.min(Math.max(1, selection.shape), highestNumber)
  const copies = shapes.filter((s) => s.number === number)
  const current = copies.find((s) => s.octave === selection.octave) ?? copies[0] ?? null
  const at = current ? shapes.indexOf(current) : -1

  const names = rootNames(root, scale)
  const rootName = names.find((n) => n.accidental === selection.accidental) ?? names[0]!
  const spelled = spellScale(rootName, root, scale).map(formatNote)

  const notes = tuning.flatMap((open, string) =>
    Array.from({ length: FRET_COUNT + 1 }, (_, fret): NeckNote | null => {
      const midi = open + fret
      const tone = scale.tones.findIndex((t) => mod(root + t.semitones, 12) === mod(midi, 12))
      if (tone < 0) return null
      return { string, fret, midi, name: spelled[tone]!, degree: degreeLabel(scale.tones[tone]!), isRoot: tone === 0 }
    }).filter((n) => n !== null),
  )

  const played = notes.filter((n) => isInShape(current, n))
  const pitches = [...new Set(played.map((n) => n.midi))].sort((a, b) => a - b)

  return {
    rootName,
    otherRootName: names.find((n) => n !== rootName) ?? null,
    noteNames: spelled,
    systems,
    system,
    shapes,
    current,
    previous: shapes[at - 1] ?? null,
    next: at < 0 ? null : (shapes[at + 1] ?? null),
    notes,
    pitches,
    problem: shapeProblem(scale, tuning),
  }
}

/** The shapes on either side as drawn, which swap when the neck is mirrored. */
export const shapesBeside = (view: Explorer, leftHanded: boolean): { left: Shape | null; right: Shape | null } =>
  leftHanded ? { left: view.next, right: view.previous } : { left: view.previous, right: view.next }

/** The shape in words, string by string, for people who can't see the neck. */
export function describeShape({ current, notes }: Explorer): string {
  if (!current) return ''
  return current.strings
    .map((frets, string) => {
      const names = frets.map((fret) => {
        const note = notes.find((n) => n.string === string && n.fret === fret)!
        return `${note.name} ${fret === 0 ? 'open' : `fret ${fret}`}`
      })
      return `String ${current.strings.length - string}: ${names.join(', ')}.`
    })
    .join(' ')
}
