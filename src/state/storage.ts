import type { Volume } from '../audio/player'
import { BPM_RANGE, type Timing } from '../audio/scheduler'
import type { LabelMode } from '../neck/NoteMarker'
import { readSynced, type SyncedName, type SyncedSettings } from './synced'

export type Theme = 'system' | 'light' | 'dark'

/** Personal settings. They are never part of a link. The synced ones follow an account, the rest stay in this browser. */
export interface Preferences extends SyncedSettings {
  theme: Theme
  labels: LabelMode
  timing: Timing
  volume: Volume
  shortcuts: boolean
  /** The player doesn't want to hear about accounts after a lesson. */
  hideAccountHint: boolean
}

export const DEFAULT_PREFERENCES: Preferences = {
  theme: 'system',
  labels: 'names',
  leftHanded: false,
  tunings: [],
  timing: { bpm: 90, notesPerBeat: 2, loop: false, click: false },
  volume: { notes: 70, click: 70 },
  shortcuts: true,
  hideAccountHint: false,
  lessonTuning: null,
  weeklyGoal: 3,
}

interface Saved {
  preferences: Preferences
  /** The last view, in link form. */
  link: string
}

/** index.html also reads this key, to set the theme before the first paint. */
const STORAGE_KEY = 'groove-tools'

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null

const oneOf = <T extends string>(value: unknown, allowed: readonly T[], fallback: T): T =>
  allowed.includes(value as T) ? (value as T) : fallback

const wholeBetween = (value: unknown, low: number, high: number, fallback: number): number =>
  Number.isInteger(value) && (value as number) >= low && (value as number) <= high ? (value as number) : fallback

function readTiming(value: unknown): Timing {
  const timing = isRecord(value) ? value : {}
  const fallback = DEFAULT_PREFERENCES.timing
  return {
    bpm: wholeBetween(timing.bpm, BPM_RANGE.low, BPM_RANGE.high, fallback.bpm),
    notesPerBeat: wholeBetween(timing.notesPerBeat, 1, 4, fallback.notesPerBeat),
    loop: timing.loop === true,
    click: timing.click === true,
  }
}

function readVolume(value: unknown): Volume {
  const volume = isRecord(value) ? value : {}
  const fallback = DEFAULT_PREFERENCES.volume
  return {
    notes: wholeBetween(volume.notes, 0, 100, fallback.notes),
    click: wholeBetween(volume.click, 0, 100, fallback.click),
  }
}

const synced = <Name extends SyncedName>(name: Name, from: Record<string, unknown>): Preferences[Name] =>
  (readSynced(name, from[name]) as Preferences[Name] | undefined) ?? DEFAULT_PREFERENCES[name]

/** Reads what was saved, dropping anything damaged or from a different version. */
export function load(): Saved {
  let saved: unknown
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
  } catch {
    saved = null
  }
  const root = isRecord(saved) ? saved : {}
  const preferences = isRecord(root.preferences) ? root.preferences : {}
  return {
    link: typeof root.link === 'string' ? root.link : '',
    preferences: {
      theme: oneOf(preferences.theme, ['system', 'light', 'dark'], DEFAULT_PREFERENCES.theme),
      labels: oneOf(preferences.labels, ['names', 'degrees', 'roots'], DEFAULT_PREFERENCES.labels),
      leftHanded: synced('leftHanded', preferences),
      tunings: synced('tunings', preferences),
      timing: readTiming(preferences.timing),
      volume: readVolume(preferences.volume),
      shortcuts: preferences.shortcuts !== false,
      hideAccountHint: preferences.hideAccountHint === true,
      lessonTuning: synced('lessonTuning', preferences),
      weeklyGoal: synced('weeklyGoal', preferences),
    },
  }
}

/** Saves one part and leaves the other as it was. */
export function save(part: Partial<Saved>): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...load(), ...part }))
  } catch {
    // Storage can be blocked or full. The app still works, it just won't remember.
  }
}
