import { findPreset, isEvenlyTuned, isValidTuning, type Tuning, tuningKey } from '../theory/tunings'

export interface SavedTuning {
  name: string
  strings: Tuning
}

/** The settings that belong to the player and not to one device, so they follow an account. */
export interface SyncedSettings {
  leftHanded: boolean
  tunings: SavedTuning[]
  /** The guitar used for lessons, or null until the player has said. */
  lessonTuning: Tuning | null
  /** Days a week the player wants to practise. */
  weeklyGoal: number
}

export type SyncedName = keyof SyncedSettings

export const TUNING_NAME_LENGTH = 30

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null

/** Reads one setting from outside. Undefined means it can't be used. */
const READERS: { [Name in SyncedName]: (value: unknown) => SyncedSettings[Name] | undefined } = {
  leftHanded: (value) => (typeof value === 'boolean' ? value : undefined),
  tunings: (value) => {
    if (!Array.isArray(value)) return undefined
    const seen = new Set<string>()
    return value.flatMap((item): SavedTuning[] => {
      if (!isRecord(item) || typeof item.name !== 'string' || !Array.isArray(item.strings)) return []
      const strings = item.strings as number[]
      if (!isValidTuning(strings) || findPreset(strings) || seen.has(tuningKey(strings))) return []
      seen.add(tuningKey(strings))
      return [{ name: item.name.slice(0, TUNING_NAME_LENGTH), strings }]
    })
  },
  lessonTuning: (value) => (Array.isArray(value) && isValidTuning(value) && isEvenlyTuned(value) ? value : undefined),
  weeklyGoal: (value) => (Number.isInteger(value) && (value as number) >= 1 && (value as number) <= 7 ? (value as number) : undefined),
}

export const SYNCED_NAMES = Object.keys(READERS) as SyncedName[]

export const isSyncedName = (name: unknown): name is SyncedName => SYNCED_NAMES.includes(name as SyncedName)

export const readSynced = <Name extends SyncedName>(name: Name, value: unknown): SyncedSettings[Name] | undefined => READERS[name](value)
