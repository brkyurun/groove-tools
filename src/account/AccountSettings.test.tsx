import { act, cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from '../App'
import { loadProgress } from '../state/progress'
import type { SyncAnswer, SyncRequest } from '../state/sync-messages'
import { finishSignIn, signIn, startAccount, tell } from './account'
import { readRecord } from './record'
import { join } from './sync'

const ANA = { id: 'ana', name: 'Ana Silva', email: 'ana@example.com' }
const BEN = { id: 'ben', name: 'Ben Okoye', email: 'ben@example.com' }
const FACT = { type: 'lesson', id: '1.1', at: '2026-12-01T10:00:00.000Z', rating: 'close' }

let signedIn: typeof ANA | null
let online: boolean
let isRecent: boolean
/** Facts by player. */
let stored: Record<string, unknown[]>
let asked: string[]

const server = async (address: string, init?: RequestInit): Promise<Response> => {
  if (!online) throw new TypeError('offline')
  const path = address.replace('/api/', '')
  asked.push(path)
  const body = init?.body ? JSON.parse(init.body as string) : null
  if (path === 'auth/get-session') return Response.json(signedIn && { user: signedIn })
  if (path === 'auth/sign-out') {
    signedIn = null
    return Response.json({ success: true })
  }
  if (path === 'auth/delete-user') {
    if (!isRecent) return Response.json({ code: 'SESSION_EXPIRED' }, { status: 400 })
    delete stored[signedIn!.id]
    signedIn = null
    return Response.json({ success: true })
  }
  if (path === 'auth/sign-in/social') return Response.json({ url: `https://accounts.google.com/?back=${encodeURIComponent(body.callbackURL)}` })
  if (!signedIn) return Response.json({}, { status: 401 })
  const { player, facts } = body as SyncRequest
  if (player !== signedIn.id) return Response.json({}, { status: 409 })
  stored[player] = [...(stored[player] ?? []), ...facts]
  return Response.json({ facts: [], last: 0, more: false, settings: [] } satisfies SyncAnswer)
}

let stop: () => void = () => {}
beforeEach(() => {
  localStorage.clear()
  localStorage.setItem('groove-tools-progress', JSON.stringify([FACT]))
  window.history.replaceState(null, '', '/')
  signedIn = null
  online = true
  isRecent = true
  stored = {}
  asked = []
  vi.stubGlobal('fetch', server)
})
afterEach(() => {
  stop()
  stop = () => {}
  cleanup()
  tell(null)
  vi.unstubAllGlobals()
})

const click = (name: string | RegExp) => userEvent.click(screen.getByRole('button', { name }))
const settled = () => act(() => new Promise((r) => setTimeout(r, 20)))
/** Opens the app as it is after a trip to Google. */
async function comeBack(address = '/?mode=learn&account=in') {
  window.history.replaceState(null, '', address)
  stop = startAccount()
  render(<App />)
  await settled()
}
async function openAs(player: typeof ANA) {
  signedIn = player
  await join(player)
  render(<App />)
  await click('Settings')
}

describe('signing in', () => {
  it('leaves for Google, and asks to come back to the same page', async () => {
    window.history.replaceState(null, '', '/?mode=learn&lesson=1.2&step=1')
    let address = ''
    await signIn((to) => void (address = to))
    expect(new URL(address).searchParams.get('back')).toBe('/?mode=learn&lesson=1.2&step=1&account=in')
  })

  it('welcomes you, adds your progress and cleans up the address', async () => {
    signedIn = ANA
    await comeBack()
    expect(screen.getByText(/Signed in as Ana Silva/)).toBeTruthy()
    expect(window.location.search).toBe('?mode=learn')
    expect(stored.ana).toEqual([FACT])
    await click('OK')
    expect(screen.queryByText(/Signed in as/)).toBeNull()
    await click('Settings')
    expect(screen.getByText('ana@example.com')).toBeTruthy()
    expect(screen.getByText('Everything is up to date.')).toBeTruthy()
  })

  it('says when it went wrong, but not when you changed your mind', async () => {
    await comeBack('/?account=failed&error=invalid_code')
    expect(screen.getByText(/Signing in didn't work/)).toBeTruthy()
    act(() => tell(null))
    window.history.replaceState(null, '', '/?account=failed&error=access_denied')
    await act(finishSignIn)
    expect(screen.queryByText(/Signing in didn't work/)).toBeNull()
    expect(readRecord()).toBeNull()
  })

  it('says so when there is no connection', async () => {
    online = false
    render(<App />)
    await click('Settings')
    await click('Sign in with Google')
    expect(await screen.findByText(/Could not reach the server/)).toBeTruthy()
  })

  it('knows you again after your account was deleted and made anew', async () => {
    signedIn = ANA
    await join(ANA)
    signedIn = { ...ANA, id: 'ana-2' }
    await comeBack()
    expect(readRecord()!.player.id).toBe('ana-2')
    expect(stored['ana-2']).toEqual([FACT])
  })
})

describe('signing out', () => {
  it('sends what is waiting, then leaves nothing behind', async () => {
    await openAs(ANA)
    await click('Sign out')
    expect(await screen.findByRole('button', { name: 'Sign in with Google' })).toBeTruthy()
    expect(signedIn).toBeNull()
    expect([loadProgress(), readRecord()]).toEqual([[], null])
    expect(stored.ana).toEqual([FACT])
  })

  it('asks first when something would be lost', async () => {
    signedIn = null
    await join(ANA)
    render(<App />)
    await click('Settings')
    expect(screen.getByText(/Your sign-in has run out/)).toBeTruthy()
    await click('Sign out')
    expect(await screen.findByText(/1 thing you did here couldn't be sent/)).toBeTruthy()
    await click('Stay signed in')
    expect(loadProgress()).toHaveLength(1)
    await click('Sign out')
    await click('Sign out anyway')
    expect(loadProgress()).toEqual([])
  })

  it('needs a connection, since the cookie would stay behind', async () => {
    await openAs(ANA)
    online = false
    await click('Sign out')
    expect(await screen.findByText(/That needs a connection/)).toBeTruthy()
    expect(readRecord()!.player).toEqual(ANA)
    expect(loadProgress()).toHaveLength(1)
  })
})

describe('deleting the account', () => {
  it('asks first, then deletes what is online and keeps what is here', async () => {
    await openAs(ANA)
    await click('Delete account')
    await click('Keep it')
    expect(asked).not.toContain('auth/delete-user')
    await click('Delete account')
    await click('Delete my account')
    expect(await screen.findByText(/Your account is deleted/)).toBeTruthy()
    expect(stored.ana).toBeUndefined()
    expect(loadProgress()).toEqual([FACT])
    expect(readRecord()).toBeNull()
  })

  it('asks for a new sign-in when the last one is old', async () => {
    isRecent = false
    await openAs(ANA)
    await click('Delete account')
    await click('Delete my account')
    expect(await screen.findByText(/sign in once more/)).toBeTruthy()
    expect(readRecord()!.player).toEqual(ANA)
  })
})

describe('when somebody else signs in', () => {
  beforeEach(async () => {
    signedIn = ANA
    await join(ANA)
    signedIn = BEN
  })

  it('can hand the browser over, without mixing anything', async () => {
    await comeBack()
    expect(screen.getByText(/holds Ana's progress, and Ben has signed in/)).toBeTruthy()
    expect(stored.ben).toBeUndefined()
    await click('Switch to Ben')
    expect(await screen.findByText(/Signed in as Ben Okoye/)).toBeTruthy()
    expect(loadProgress()).toEqual([])
    expect(stored).toEqual({ ana: [FACT], ben: [] })
  })

  it('can stay as it was', async () => {
    await comeBack()
    await click('Stay with Ana')
    expect(signedIn).toBeNull()
    expect(readRecord()!.player).toEqual(ANA)
    expect(loadProgress()).toEqual([FACT])
  })

  it('notices when it happened in another tab', async () => {
    await comeBack('/?mode=learn')
    expect(await screen.findByText(/Ben has signed in/)).toBeTruthy()
  })
})

it('tells guests where their progress is, until they have heard enough', async () => {
  localStorage.setItem('groove-tools', JSON.stringify({ preferences: { lessonTuning: [40, 45, 50, 55, 59, 64] } }))
  window.history.replaceState(null, '', '/?mode=learn&lesson=1.1&step=2')
  render(<App />)
  await click('Getting there')
  expect(screen.getByText(/saved only in this browser/)).toBeTruthy()
  await click("Don't show this again")
  expect(screen.queryByText(/saved only in this browser/)).toBeNull()
  cleanup()
  window.history.replaceState(null, '', '/?mode=learn&lesson=1.1&step=2')
  render(<App />)
  await click('Getting there')
  expect(screen.queryByText(/saved only in this browser/)).toBeNull()
})
