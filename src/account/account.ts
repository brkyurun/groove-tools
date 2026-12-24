import { useSyncExternalStore } from 'react'
import { type Player, readRecord, writeRecord } from './record'
import { forget, join, startSyncing, SYNCED, type SyncState, syncNow, syncState } from './sync'

/** Something to tell the player once, above the page. */
export type Notice =
  | { kind: 'welcome'; name: string }
  | { kind: 'failed' }
  | { kind: 'deleted' }
  /** This browser holds somebody's progress, and somebody else has signed in. */
  | { kind: 'stranger'; here: Player; now: Player }

export interface Account {
  /** Whose browser this is, or null for a guest. */
  player: Player | null
  sync: SyncState
  /** How many things the account doesn't have yet. */
  waiting: number
  notice: Notice | null
}

const CHANGED = 'groove-tools:account'
/** Added to the address Google sends people back to. */
const RETURN = 'account'

let notice: Notice | null = null
let shown: Account = { player: null, sync: 'guest', waiting: 0, notice: null }

function current(): Account {
  const record = readRecord()
  const next: Account = {
    player: record?.player ?? null,
    sync: syncState(),
    waiting: record ? record.waiting.length + Object.keys(record.changed).length : 0,
    notice,
  }
  // The same object while nothing changes, which React relies on.
  if (JSON.stringify(next) !== JSON.stringify(shown)) shown = next
  return shown
}

function subscribe(onChange: () => void): () => void {
  const events = [CHANGED, SYNCED, 'storage']
  for (const name of events) window.addEventListener(name, onChange)
  return () => {
    for (const name of events) window.removeEventListener(name, onChange)
  }
}

export const useAccount = (): Account => useSyncExternalStore(subscribe, current)

export function tell(next: Notice | null): void {
  notice = next
  window.dispatchEvent(new Event(CHANGED))
}

const post = (path: string, body: object = {}) =>
  fetch(`/api/auth/${path}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })

/** The page to come back to, marked so the app knows why it was opened. */
function returnTo(outcome: 'in' | 'failed'): string {
  const params = new URLSearchParams(window.location.search)
  params.set(RETURN, outcome)
  return `/?${params}`
}

/** Leaves for Google. Throws when that isn't possible, for example offline. */
export async function signIn(go: (address: string) => void = (address) => window.location.assign(address)): Promise<void> {
  const response = await post('sign-in/social', { provider: 'google', callbackURL: returnTo('in'), errorCallbackURL: returnTo('failed') })
  const { url } = (await response.json()) as { url?: unknown }
  if (!response.ok || typeof url !== 'string') throw new Error('No address to sign in at')
  go(url)
}

/** Who the server says is signed in, or null. */
async function whoIsSignedIn(): Promise<Player | null> {
  const response = await fetch('/api/auth/get-session')
  if (!response.ok) throw new Error('No answer')
  const { id, name, email } = ((await response.json()) as { user?: Partial<Player> } | null)?.user ?? {}
  return id && email ? { id, name: name || email, email } : null
}

/** Joins this browser to whoever is signed in, unless it holds somebody else's progress. */
async function welcome(): Promise<void> {
  const now = await whoIsSignedIn()
  if (!now) return tell({ kind: 'failed' })
  const here = readRecord()?.player
  if (here?.id === now.id) {
    await syncNow()
    return tell(null)
  }
  // The same address with a new id means the account was deleted and made again.
  if (here && here.email !== now.email) return tell({ kind: 'stranger', here, now })
  tell({ kind: 'welcome', name: now.name })
  await join(now)
}

/**
 * Finishes signing in after the trip to Google. Call it before anything is
 * drawn: it takes its mark out of the address straight away.
 */
export async function finishSignIn(): Promise<void> {
  const params = new URLSearchParams(window.location.search)
  const outcome = params.get(RETURN)
  if (!outcome) return
  const error = params.get('error')
  for (const name of [RETURN, 'error', 'error_description']) params.delete(name)
  const rest = params.toString()
  window.history.replaceState(null, '', rest ? `/?${rest}` : '/')
  // Changing your mind at Google isn't a failure.
  if (error === 'access_denied') return
  if (outcome !== 'in' || error) return tell({ kind: 'failed' })
  try {
    await welcome()
  } catch {
    tell({ kind: 'failed' })
  }
}

/** Call once, before anything is drawn. */
export function startAccount(): () => void {
  // Somebody signed in from another tab. Finds out who, to ask what to do.
  const onSynced = () => {
    if (syncState() === 'stranger' && notice?.kind !== 'stranger') welcome().catch(() => {})
  }
  window.addEventListener(SYNCED, onSynced)
  void finishSignIn()
  const stop = startSyncing()
  return () => {
    window.removeEventListener(SYNCED, onSynced)
    stop()
  }
}

/** Gives the browser to whoever has signed in. What the last player did here stays in their own account. */
export async function handOver(now: Player): Promise<void> {
  forget()
  tell({ kind: 'welcome', name: now.name })
  await join(now)
}

/** Signs out on the server too, so it throws without a connection: the cookie would stay behind. */
async function endSession(): Promise<void> {
  if (!(await post('sign-out')).ok) throw new Error('Not signed out')
}

/** Sends the newcomer away again and leaves the browser as it was. */
export async function sendAway(): Promise<void> {
  await endSession()
  tell(null)
}

/** Sends what's waiting first. Returns false, and changes nothing, if some of it would be lost. */
export async function signOut({ losing = false } = {}): Promise<boolean> {
  await syncNow()
  if (!losing && current().waiting > 0) return false
  await endSession()
  forget()
  tell(null)
  return true
}

/** Deletes everything online and keeps what's in this browser. Returns 'again' when it needs a recent sign-in. */
export async function deleteAccount(): Promise<'deleted' | 'again'> {
  // So that anything done on another device is here before it goes.
  await syncNow()
  const response = await post('delete-user')
  if (!response.ok) {
    const { code } = (await response.json().catch(() => ({}))) as { code?: string }
    if (code === 'SESSION_EXPIRED' || response.status === 401) return 'again'
    throw new Error('Not deleted')
  }
  writeRecord(null)
  tell({ kind: 'deleted' })
  return 'deleted'
}
