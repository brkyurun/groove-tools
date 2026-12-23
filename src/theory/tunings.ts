import { commonNames, formatNote, mod } from './notes'

/** Open string pitches of a 6 or 7-string guitar as MIDI numbers, lowest string first. Middle C is 60. */
export type Tuning = readonly number[]

export interface TuningPreset {
  id: string
  name: string
  strings: Tuning
  /** Open string names, lowest first. */
  notes: string
}

export const TUNING_PRESETS = [
  { id: 'standard', name: 'Standard', strings: [40, 45, 50, 55, 59, 64], notes: 'E A D G B E' },
  { id: 'eb-standard', name: 'E♭ standard', strings: [39, 44, 49, 54, 58, 63], notes: 'E♭ A♭ D♭ G♭ B♭ E♭' },
  { id: 'd-standard', name: 'D standard', strings: [38, 43, 48, 53, 57, 62], notes: 'D G C F A D' },
  { id: 'c-standard', name: 'C standard', strings: [36, 41, 46, 51, 55, 60], notes: 'C F B♭ E♭ G C' },
  { id: 'b-standard', name: 'B standard', strings: [35, 40, 45, 50, 54, 59], notes: 'B E A D F♯ B' },
  { id: 'drop-d', name: 'Drop D', strings: [38, 45, 50, 55, 59, 64], notes: 'D A D G B E' },
  { id: 'drop-c', name: 'Drop C', strings: [36, 43, 48, 53, 57, 62], notes: 'C G C F A D' },
  { id: 'double-drop-d', name: 'Double drop D', strings: [38, 45, 50, 55, 59, 62], notes: 'D A D G B D' },
  { id: 'dadgad', name: 'DADGAD', strings: [38, 45, 50, 55, 57, 62], notes: 'D A D G A D' },
  { id: 'open-g', name: 'Open G', strings: [38, 43, 50, 55, 59, 62], notes: 'D G D G B D' },
  { id: 'open-d', name: 'Open D', strings: [38, 45, 50, 54, 57, 62], notes: 'D A D F♯ A D' },
  { id: 'open-e', name: 'Open E', strings: [40, 47, 52, 56, 59, 64], notes: 'E B E G♯ B E' },
  { id: '7-standard', name: '7-string standard', strings: [35, 40, 45, 50, 55, 59, 64], notes: 'B E A D G B E' },
  { id: '7-bb-standard', name: '7-string B♭ standard', strings: [34, 39, 44, 49, 54, 58, 63], notes: 'B♭ E♭ A♭ D♭ G♭ B♭ E♭' },
  { id: '7-a-standard', name: '7-string A standard', strings: [33, 38, 43, 48, 53, 57, 62], notes: 'A D G C F A D' },
  { id: '7-drop-a', name: '7-string drop A', strings: [33, 40, 45, 50, 55, 59, 64], notes: 'A E A D G B E' },
] as const satisfies readonly TuningPreset[]

export const STANDARD: Tuning = TUNING_PRESETS[0].strings
const STANDARD_7: Tuning = TUNING_PRESETS.find((t) => t.id === '7-standard')!.strings

/** Standard tuning for a guitar with this many strings. */
const standardFor = (stringCount: number): Tuning => (stringCount === 7 ? STANDARD_7 : STANDARD)

/** Strings are numbered from the thinnest, so the lowest is 6 or 7. */
export const stringNumber = (string: number, tuning: Tuning): number => tuning.length - string

const gaps = (tuning: Tuning): number[] => tuning.slice(1).map((pitch, i) => pitch - tuning[i]!)

/** True for standard and anything tuned evenly up or down from it, where familiar shapes still hold. */
export function isEvenlyTuned(tuning: Tuning): boolean {
  const standard = gaps(standardFor(tuning.length))
  return gaps(tuning).every((gap, i) => gap === standard[i])
}

/** CAGED describes six-string chord shapes, so its names only fit an evenly tuned six-string. */
export const fitsCaged = (tuning: Tuning): boolean => tuning.length === 6 && isEvenlyTuned(tuning)

/** Each string must be tuned higher than the one below it for shapes to climb the neck. */
export const isAscending = (tuning: Tuning): boolean => gaps(tuning).every((gap) => gap > 0)

/** Below this, strings are too slack to play and too low to hear as notes. */
const LOWEST_PITCH = 28

/** How far a string can be retuned: an octave down or a fifth up from standard. */
export function stringRange(string: number, stringCount: number): { low: number; high: number } {
  const standard = standardFor(stringCount)[string]!
  return { low: Math.max(LOWEST_PITCH, standard - 12), high: standard + 7 }
}

export const isValidTuning = (tuning: Tuning): boolean =>
  (tuning.length === 6 || tuning.length === 7) &&
  tuning.every((pitch, s) => {
    const { low, high } = stringRange(s, tuning.length)
    return Number.isInteger(pitch) && pitch >= low && pitch <= high
  })

/** Text form used in links and as a list key, e.g. 38-45-50-55-59-64. */
export const tuningKey = (tuning: Tuning): string => tuning.join('-')

export function parseTuningKey(text: string): Tuning | null {
  const tuning = text.split('-').map(Number)
  return isValidTuning(tuning) ? tuning : null
}

export const isSameTuning = (a: Tuning, b: Tuning): boolean =>
  a.length === b.length && a.every((pitch, i) => pitch === b[i])

export const findPreset = (tuning: Tuning): TuningPreset | undefined =>
  TUNING_PRESETS.find((preset) => isSameTuning(preset.strings, tuning))

/** Open string names, lowest first. Custom tunings use flats, as players usually do. */
export function openStringNames(tuning: Tuning): string[] {
  return (
    findPreset(tuning)?.notes.split(' ') ?? tuning.map((pitch) => formatNote(commonNames(mod(pitch, 12)).at(-1)!))
  )
}
