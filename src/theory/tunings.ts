import { commonNames, formatNote, mod } from './notes'


/** Open string pitches as MIDI numbers, lowest string (6) first. Middle C is 60. */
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
  { id: 'drop-d', name: 'Drop D', strings: [38, 45, 50, 55, 59, 64], notes: 'D A D G B E' },
  { id: 'drop-c', name: 'Drop C', strings: [36, 43, 48, 53, 57, 62], notes: 'C G C F A D' },
  { id: 'double-drop-d', name: 'Double drop D', strings: [38, 45, 50, 55, 59, 62], notes: 'D A D G B D' },
  { id: 'dadgad', name: 'DADGAD', strings: [38, 45, 50, 55, 57, 62], notes: 'D A D G A D' },
  { id: 'open-g', name: 'Open G', strings: [38, 43, 50, 55, 59, 62], notes: 'D G D G B D' },
  { id: 'open-d', name: 'Open D', strings: [38, 45, 50, 54, 57, 62], notes: 'D A D F♯ A D' },
  { id: 'open-e', name: 'Open E', strings: [40, 47, 52, 56, 59, 64], notes: 'E B E G♯ B E' },
] as const satisfies readonly TuningPreset[]

export const STANDARD: Tuning = TUNING_PRESETS[0].strings

const gaps = (tuning: Tuning): number[] => tuning.slice(1).map((pitch, i) => pitch - tuning[i]!)

/** True for standard and anything tuned evenly up or down from it, where familiar shapes still hold. */
export function hasStandardGaps(tuning: Tuning): boolean {
  const standard = gaps(STANDARD)
  return gaps(tuning).every((gap, i) => gap === standard[i])
}

/** Each string must be tuned higher than the one below it for shapes to climb the neck. */
export const isAscending = (tuning: Tuning): boolean => gaps(tuning).every((gap) => gap > 0)

/** How far a string can be retuned: an octave down or a fifth up from standard. */
export const stringRange = (string: number): { low: number; high: number } => ({
  low: STANDARD[string]! - 12,
  high: STANDARD[string]! + 7,
})

export const isValidTuning = (tuning: Tuning): boolean =>
  tuning.length === STANDARD.length &&
  tuning.every((pitch, s) => {
    const { low, high } = stringRange(s)
    return Number.isInteger(pitch) && pitch >= low && pitch <= high
  })

/** Text form used in links and as a list key, e.g. 38-45-50-55-59-64. */
export const tuningKey = (tuning: Tuning): string => tuning.join('-')

export function parseTuningKey(text: string): Tuning | null {
  const tuning = text.split('-').map(Number)
  return isValidTuning(tuning) ? tuning : null
}

export const isSameTuning = (a: Tuning, b: Tuning): boolean => a.every((pitch, i) => pitch === b[i])

export const findPreset = (tuning: Tuning): TuningPreset | undefined =>
  TUNING_PRESETS.find((preset) => isSameTuning(preset.strings, tuning))

/** Open string names, lowest first. Custom tunings use flats, as players usually do. */
export function openStringNames(tuning: Tuning): string[] {
  return (
    findPreset(tuning)?.notes.split(' ') ?? tuning.map((pitch) => formatNote(commonNames(mod(pitch, 12)).at(-1)!))
  )
}
