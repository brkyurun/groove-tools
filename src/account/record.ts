import { FACT_KINDS, type Fact, keyOf } from '../state/facts'
import { isSyncedName, type SavedTuning, type SyncedName } from '../state/synced'

export interface Player {
  id: string
  name: string
  email: string
}

/** What this browser remembers about the account it belongs to. Nobody signed in means no record. */
export interface AccountRecord {
  player: Player
  /** The number of the last fact received. */
  last: number
  /** Which kinds of fact this browser knew when it received them. */
  kinds: number
  /** Keys of the facts the account doesn't have yet. */
  waiting: string[]
  /** Settings the account doesn't have yet, and when they were changed. */
  changed: Partial<Record<SyncedName, string>>
  /** Tunings made here before signing in, until they have been added to the account's own. */
  bringing: SavedTuning[]
}

const STORAGE_KEY = 'groove-tools-account'
/** Fired when there is something new to send. */
export const WAITING = 'groove-tools:waiting'

export function readRecord(): AccountRecord | null {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as AccountRecord | null
    if (typeof saved?.player?.id !== 'string' || !Array.isArray(saved.waiting)) return null
    // An older version had to skip what it didn't know, so everything is fetched once more.
    return saved.kinds === FACT_KINDS ? saved : { ...saved, kinds: FACT_KINDS, last: 0 }
  } catch {
    return null
  }
}

export function writeRecord(record: AccountRecord | null): void {
  try {
    if (record) localStorage.setItem(STORAGE_KEY, JSON.stringify(record))
    else localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Without storage there is nothing to keep in step either.
  }
}

const announce = () => window.dispatchEvent(new Event(WAITING))

/** Remembers to send this. Does nothing when nobody is signed in. */
export function factWaits(fact: Fact): void {
  const record = readRecord()
  if (!record) return
  writeRecord({ ...record, waiting: [...record.waiting, keyOf(fact)] })
  announce()
}

export function settingsWait(names: string[]): void {
  const record = readRecord()
  const synced = names.filter(isSyncedName)
  if (!record || synced.length === 0) return
  const now = new Date().toISOString()
  writeRecord({ ...record, changed: { ...record.changed, ...Object.fromEntries(synced.map((name) => [name, now])) } })
  announce()
}
