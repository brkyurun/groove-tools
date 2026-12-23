/** 0 = C, 11 = B. */
export type PitchClass = number

const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const
const LETTER_PITCH = [0, 2, 4, 5, 7, 9, 11] as const

/** Modulo that never returns a negative number. */
export const mod = (n: number, m: number): number => ((n % m) + m) % m

export interface NoteName {
  /** Index into C D E F G A B. */
  letter: number
  /** -2 double flat, -1 flat, 0 natural, 1 sharp, 2 double sharp. */
  accidental: number
}

const ACCIDENTAL_TEXT: Record<number, string> = { [-2]: '♭♭', [-1]: '♭', 0: '', 1: '♯', 2: 'x' }

export const accidentalText = (accidental: number): string => ACCIDENTAL_TEXT[accidental] ?? '?'

export const formatNote = (note: NoteName): string =>
  `${LETTERS[note.letter]}${accidentalText(note.accidental)}`

export const pitchClassOf = (note: NoteName): PitchClass =>
  mod(LETTER_PITCH[note.letter]! + note.accidental, 12)

/** The name for `pitch` that uses the given letter, e.g. pitch 5 on E is E♯. */
export function nameOnLetter(pitch: PitchClass, letter: number): NoteName {
  const wrapped = mod(letter, 7)
  const difference = mod(pitch - LETTER_PITCH[wrapped]!, 12)
  return { letter: wrapped, accidental: difference > 6 ? difference - 12 : difference }
}

/** The one or two everyday names of a pitch: C, or C♯ and D♭. */
export function commonNames(pitch: PitchClass): NoteName[] {
  const natural = LETTER_PITCH.findIndex((p) => p === pitch)
  if (natural >= 0) return [{ letter: natural, accidental: 0 }]
  const below = LETTER_PITCH.findIndex((p) => p === pitch - 1)
  return [
    { letter: below, accidental: 1 },
    { letter: mod(below + 1, 7), accidental: -1 },
  ]
}
