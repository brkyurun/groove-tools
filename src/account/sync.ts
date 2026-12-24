import { FACT_KINDS, keyOf } from '../state/facts'
import { addFacts, clearProgress, loadProgress } from '../state/progress'
import { DEFAULT_PREFERENCES, load } from '../state/storage'
import type { Change, SyncAnswer, SyncRequest } from '../state/sync-messages'
import { readSynced, SYNCED_NAMES, type SyncedName, type SyncedSettings } from '../state/synced'
import { adoptSettings } from '../state/usePreferences'
import { tuningKey } from '../theory/tunings'
import { type AccountRecord, type Player, readRecord, settingsWait, WAITING, writeRecord } from './record'

/** The server refuses more than this at once. */
const BATCH = 500
/** Coming back to the app asks for news at most this often. */
const NEWS_AFTER = 60_000
/** Older than any real change, so what the account already has wins. */
const LONG_AGO = new Date(0).toISOString()

/**
 * How the last attempt went. 'later' covers being offline and any trouble on
 * the server: what's waiting is sent next time. 'expired' needs a new sign-in,
 * and 'stranger' means somebody else is signed in than this browser's player.
 */
export type SyncState = 'guest' | 'done' | 'later' | 'expired' | 'stranger'

const isJson = (value: unknown, other: unknown) => JSON.stringify(value) === JSON.stringify(other)

function requestFor(record: AccountRecord): SyncRequest {
  const facts = new Map(loadProgress().map((f) => [keyOf(f), f]))
  const { preferences } = load()
  return {
    player: record.player.id,
    after: record.last,
    facts: record.waiting.slice(0, BATCH).flatMap((key) => facts.get(key) ?? []),
    settings: Object.entries(record.changed).map(([name, changedAt]) => ({ name, value: preferences[name as SyncedName], changedAt }) as Change),
  }
}

/** Takes in the answer. Things may have happened while it was on its way, so everything is read again first. */
function takeIn(sent: AccountRecord, request: SyncRequest, answer: SyncAnswer): AccountRecord | null {
  const record = readRecord()
  // Signed out, or somebody else signed in, in the meantime.
  if (record?.player.id !== sent.player.id) return null

  addFacts(answer.facts)

  const arrived = new Set(sent.waiting.slice(0, BATCH))
  const changed = { ...record.changed }
  for (const { name, changedAt } of request.settings) if (changed[name] === changedAt) delete changed[name]

  const { preferences } = load()
  const adopted: Partial<Record<SyncedName, unknown>> = {}
  for (const setting of answer.settings) {
    const value = readSynced(setting.name, setting.value)
    // A change made here since then is newer, and goes out next.
    if (value === undefined || changed[setting.name] || isJson(value, preferences[setting.name])) continue
    adopted[setting.name] = value
  }
  if (Object.keys(adopted).length) adoptSettings(adopted as Partial<SyncedSettings>)

  const next = { ...record, last: answer.last, waiting: record.waiting.filter((key) => !arrived.has(key)), changed, bringing: [] }
  writeRecord(next)
  if (record.bringing.length) bringTunings(record.bringing)
  return readRecord()
}

/** Tunings made before signing in join the account's own instead of being replaced by them. */
function bringTunings(bringing: AccountRecord['bringing']): void {
  const { tunings } = load().preferences
  const known = new Set(tunings.map((t) => tuningKey(t.strings)))
  const added = bringing.filter((t) => !known.has(tuningKey(t.strings)))
  if (!added.length) return
  adoptSettings({ tunings: [...tunings, ...added] })
  settingsWait(['tunings'])
}

async function exchange(): Promise<SyncState> {
  for (;;) {
    const record = readRecord()
    if (!record) return 'guest'
    const request = requestFor(record)
    let answer: SyncAnswer
    try {
      const response = await fetch('/api/sync', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(request) })
      if (response.status === 401) return 'expired'
      if (response.status === 409) return 'stranger'
      if (!response.ok) return 'later'
      answer = (await response.json()) as SyncAnswer
      if (!Array.isArray(answer.facts)) return 'later'
    } catch {
      return 'later'
    }
    const next = takeIn(record, request, answer)
    if (!next) return 'guest'
    if (!answer.more && next.waiting.length === 0 && Object.keys(next.changed).length === 0) return 'done'
  }
}

let running: Promise<SyncState> | null = null
let state: SyncState = 'guest'
/** Fired when an attempt ends, however it went. */
export const SYNCED = 'groove-tools:synced'
/** How the last attempt went. */
export const syncState = (): SyncState => (readRecord() ? state : 'guest')
let lastTried = 0

/** Sends what's waiting and fetches what's new. Calls while it's busy share the same result, since it goes on until nothing waits. */
export function syncNow(): Promise<SyncState> {
  if (!readRecord()) return Promise.resolve('guest')
  lastTried = Date.now()
  running ??= exchange().catch((): SyncState => 'later').then((result) => {
    running = null
    state = result
    window.dispatchEvent(new Event(SYNCED))
    return result
  })
  return running
}

/** Joins this browser to an account. Whatever was done here as a guest goes with it. */
export function join(player: Player): Promise<SyncState> {
  const { preferences } = load()
  const chosen = SYNCED_NAMES.filter((name) => !isJson(preferences[name], DEFAULT_PREFERENCES[name]))
  writeRecord({
    player,
    last: 0,
    kinds: FACT_KINDS,
    waiting: loadProgress().map(keyOf),
    changed: Object.fromEntries(chosen.map((name) => [name, LONG_AGO])),
    bringing: preferences.tunings,
  })
  return syncNow()
}

/** Forgets the account and its player's things in this browser. They stay in the account. */
export function forget(): void {
  writeRecord(null)
  clearProgress()
  adoptSettings(Object.fromEntries(SYNCED_NAMES.map((name) => [name, DEFAULT_PREFERENCES[name]])))
}

/** Keeps in step from now on. Does nothing, and asks for nothing, while nobody is signed in. */
export function startSyncing(): () => void {
  const now = () => void syncNow()
  const onVisible = () => {
    if (document.visibilityState === 'visible' && Date.now() - lastTried > NEWS_AFTER) now()
  }
  window.addEventListener(WAITING, now)
  window.addEventListener('online', now)
  document.addEventListener('visibilitychange', onVisible)
  now()
  return () => {
    window.removeEventListener(WAITING, now)
    window.removeEventListener('online', now)
    document.removeEventListener('visibilitychange', onVisible)
  }
}
