import { accidentalText, commonNames, formatNote, mod, nameOnLetter, type NoteName, type PitchClass } from './notes'

export interface ScaleTone {
  /** Semitones above the root. */
  semitones: number
  /** 1 to 7. Decides which letter the note is spelled with. */
  degree: number
}

/**
 * The five-note skeleton a compact position is built on. Positions follow the
 * pentatonic box, which is where the hand sits.
 */
export interface Frame {
  semitones: readonly number[]
  /** The frame tone that starts shape 1. */
  first: number
  /** CAGED letters, in the same order as `semitones`. */
  letters: readonly string[]
}

export interface Scale {
  id: string
  name: string
  tones: readonly ScaleTone[]
  frame: Frame
}

const MAJOR_DEGREES = [0, 2, 4, 5, 7, 9, 11] as const

const MAJOR_FRAME: Frame = { semitones: [0, 2, 4, 7, 9], first: 0, letters: ['E', 'D', 'C', 'A', 'G'] }
const MINOR_FRAME: Frame = { semitones: [0, 3, 5, 7, 10], first: 0, letters: ['E', 'D', 'C', 'A', 'G'] }
/** Locrian has no perfect fifth, so it borrows the frame of its parent major, a semitone up. */
const LOCRIAN_FRAME: Frame = { semitones: [1, 3, 5, 8, 10], first: 10, letters: ['E', 'D', 'C', 'A', 'G'] }

/** Reads '1 b3 4 5 b7' into scale tones. */
function tones(degrees: string): ScaleTone[] {
  return degrees.split(' ').map((text) => {
    const degree = Number(text.at(-1))
    const flats = text.length - 1
    return { semitones: MAJOR_DEGREES[degree - 1]! + (text.startsWith('#') ? flats : -flats), degree }
  })
}

const scale = (id: string, name: string, degrees: string, frame: Frame): Scale => ({
  id,
  name,
  tones: tones(degrees),
  frame,
})

export const SCALES = [
  scale('minor-pentatonic', 'minor pentatonic', '1 b3 4 5 b7', MINOR_FRAME),
  scale('major-pentatonic', 'major pentatonic', '1 2 3 5 6', MAJOR_FRAME),
  scale('blues', 'blues', '1 b3 4 b5 5 b7', MINOR_FRAME),
  scale('major', 'major', '1 2 3 4 5 6 7', MAJOR_FRAME),
  scale('minor', 'natural minor', '1 2 b3 4 5 b6 b7', MINOR_FRAME),
  scale('harmonic-minor', 'harmonic minor', '1 2 b3 4 5 b6 7', MINOR_FRAME),
  scale('melodic-minor', 'melodic minor', '1 2 b3 4 5 6 7', MINOR_FRAME),
  scale('dorian', 'Dorian', '1 2 b3 4 5 6 b7', MINOR_FRAME),
  scale('phrygian', 'Phrygian', '1 b2 b3 4 5 b6 b7', MINOR_FRAME),
  scale('lydian', 'Lydian', '1 2 3 #4 5 6 7', MAJOR_FRAME),
  scale('mixolydian', 'Mixolydian', '1 2 3 4 5 6 b7', MAJOR_FRAME),
  scale('locrian', 'Locrian', '1 b2 b3 4 b5 b6 b7', LOCRIAN_FRAME),
] as const satisfies readonly Scale[]

export const DEFAULT_SCALE: Scale = SCALES[0]

export const findScale = (id: string): Scale | undefined => SCALES.find((s) => s.id === id)

/** 'b3' style label, written ♭3. */
export function degreeLabel(tone: ScaleTone): string {
  return accidentalText(tone.semitones - MAJOR_DEGREES[tone.degree - 1]!) + tone.degree
}

/** Spells each tone on its own letter, so F♯ major has E♯ rather than F. */
export function spellScale(root: NoteName, rootPitch: PitchClass, scale: Scale): NoteName[] {
  return scale.tones.map((t) => nameOnLetter(mod(rootPitch + t.semitones, 12), root.letter + t.degree - 1))
}

/**
 * Names this root can sensibly take in this scale, best first. A name that
 * would need double sharps or flats is left out when a cleaner one exists.
 */
export function rootNames(pitch: PitchClass, scale: Scale): NoteName[] {
  const scored = commonNames(pitch).map((name) => {
    const spelled = spellScale(name, pitch, scale)
    return {
      name,
      accidentals: spelled.reduce((sum, n) => sum + Math.abs(n.accidental), 0),
      hasDouble: spelled.some((n) => Math.abs(n.accidental) > 1),
    }
  })
  const clean = scored.filter((s) => !s.hasDouble)
  // On a tie, players say F♯ but E♭.
  const tieBreak = (n: NoteName) => (pitch === 6 ? -n.accidental : n.accidental)
  return (clean.length > 0 ? clean : scored)
    .sort((a, b) => a.accidentals - b.accidentals || tieBreak(a.name) - tieBreak(b.name))
    .map((s) => s.name)
}

export const scaleTitle = (root: NoteName, scale: Scale): string => `${formatNote(root)} ${scale.name}`
