import { act, cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { type Fact, keyOf } from '../state/facts'
import { loadProgress, useProgress } from '../state/progress'
import { DEFAULT_PREFERENCES, load, save } from '../state/storage'
import type { Change, SyncAnswer, SyncRequest } from '../state/sync-messages'
import { usePreferences } from '../state/usePreferences'
import { readRecord, writeRecord } from './record'
import { forget, join, startSyncing, syncNow } from './sync'

const ANA = { id: 'ana', name: 'Ana', email: 'ana@example.com' }
const BEN = { id: 'ben', name: 'Ben', email: 'ben@example.com' }

/** Behaves like worker/sync.ts, which has tests of its own against a real database. */
const accounts = new Map<string, { facts: Fact[]; settings: Map<string, Change> }>()
let signedIn: string | null
let online: boolean
let most: number
let whileAway: (() => void) | null
const account = (id: string) => accounts.get(id) ?? accounts.set(id, { facts: [], settings: new Map() }).get(id)!

const server = vi.fn(async (_: string, init: RequestInit): Promise<Response> => {
  if (!online) throw new TypeError('offline')
  const { player, after, facts, settings } = JSON.parse(init.body as string) as SyncRequest
  if (!signedIn) return Response.json({}, { status: 401 })
  if (signedIn !== player) return Response.json({}, { status: 409 })
  const mine = account(player)
  for (const f of facts) if (!mine.facts.some((g) => keyOf(g) === keyOf(f))) mine.facts.push(f)
  for (const s of settings) if (s.changedAt > (mine.settings.get(s.name)?.changedAt ?? '')) mine.settings.set(s.name, s)
  const newer = mine.facts.slice(after)
  const answer: SyncAnswer = { facts: newer.slice(0, most), last: after + Math.min(newer.length, most), more: newer.length > most, settings: [...mine.settings.values()] }
  whileAway?.()
  whileAway = null
  return Response.json(answer)
})

const lesson = (id: string, minute: number): Fact => ({ type: 'lesson', id, at: new Date(Date.UTC(2026, 11, 1, 10, minute)).toISOString(), rating: 'close' })
const practised = (...facts: Fact[]) => localStorage.setItem('groove-tools-progress', JSON.stringify(facts))
const prefers = (part: object) => save({ preferences: { ...load().preferences, ...part } })
const ids = (facts: readonly Fact[]) => facts.map((f) => f.id)

let stop: () => void = () => {}
beforeEach(() => {
  localStorage.clear()
  accounts.clear()
  signedIn = 'ana'
  online = true
  most = 1000
  whileAway = null
  server.mockClear()
  vi.stubGlobal('fetch', server)
})
afterEach(() => {
  stop()
  stop = () => {}
  cleanup()
  vi.unstubAllGlobals()
})

/** Shows what the app would, and finishes a lesson when asked. */
function Screen() {
  const { facts, record } = useProgress()
  const { preferences, prefer } = usePreferences()
  return (
    <>
      <p>{`${ids(facts).join(' ')}, ${preferences.weeklyGoal} days`}</p>
      <button type="button" onClick={() => record({ type: 'lesson', id: 'new', rating: 'ideas' })}>
        Finish
      </button>
      <button type="button" onClick={() => prefer({ weeklyGoal: 7, theme: 'dark' })}>
        Set goal
      </button>
    </>
  )
}
const press = (name: string) => act(async () => screen.getByText(name).click())

it('asks for nothing while nobody is signed in', async () => {
  practised(lesson('1.1', 1))
  stop = startSyncing()
  render(<Screen />)
  await press('Finish')
  await press('Set goal')
  expect(await syncNow()).toBe('guest')
  expect(server).not.toHaveBeenCalled()
  expect(ids(loadProgress())).toEqual(['1.1', 'new'])
})

describe('signing in', () => {
  it('adds what was done as a guest to the account, in order of time', async () => {
    account('ana').facts.push(lesson('1.2', 2))
    practised(lesson('1.1', 1), lesson('1.3', 3))
    expect(await join(ANA)).toBe('done')
    expect(ids(loadProgress())).toEqual(['1.1', '1.2', '1.3'])
    expect(ids(account('ana').facts).sort()).toEqual(['1.1', '1.2', '1.3'])
    expect(readRecord()).toMatchObject({ waiting: [], changed: {}, last: 3 })
  })

  it("lets the account's settings win, but keeps tunings from both", async () => {
    const tuning = (name: string, low: number) => ({ name, strings: [low, 45, 50, 55, 59, 65] })
    const at = '2026-12-01T10:00:00.000Z'
    account('ana').settings.set('weeklyGoal', { name: 'weeklyGoal', value: 5, changedAt: at })
    account('ana').settings.set('tunings', { name: 'tunings', value: [tuning('Theirs', 37)], changedAt: at })
    prefers({ weeklyGoal: 2, leftHanded: true, theme: 'dark', tunings: [tuning('Mine', 39)] })
    expect(await join(ANA)).toBe('done')
    const { preferences } = load()
    expect(preferences).toMatchObject({ weeklyGoal: 5, leftHanded: true, theme: 'dark' })
    expect(preferences.tunings.map((t) => t.name)).toEqual(['Theirs', 'Mine'])
    expect((account('ana').settings.get('tunings')!.value as { name: string }[]).map((t) => t.name)).toEqual(['Theirs', 'Mine'])
    expect(account('ana').settings.get('leftHanded')!.value).toBe(true)
    expect(account('ana').settings.has('theme')).toBe(false)
  })

  it('sends and receives a long history in parts', async () => {
    most = 400
    practised(...Array.from({ length: 1200 }, (_, i) => lesson('mine', i)))
    account('ana').facts.push(...Array.from({ length: 900 }, (_, i) => lesson('theirs', i)))
    expect(await join(ANA)).toBe('done')
    expect(account('ana').facts).toHaveLength(2100)
    expect(loadProgress()).toHaveLength(2100)
    for (const [, init] of server.mock.calls) expect((JSON.parse(init.body as string) as SyncRequest).facts.length).toBeLessThanOrEqual(500)
  })
})

describe('staying in step', () => {
  it('sends each thing as it happens, and only what the account lacks', async () => {
    await join(ANA)
    stop = startSyncing()
    render(<Screen />)
    await press('Finish')
    await press('Set goal')
    await act(() => syncNow())
    expect(ids(account('ana').facts)).toEqual(['new'])
    expect(account('ana').settings.get('weeklyGoal')!.value).toBe(7)
    server.mockClear()
    await syncNow()
    expect(JSON.parse(server.mock.calls[0]![1].body as string)).toMatchObject({ facts: [], settings: [], after: 1 })
  })

  it('keeps what was done offline, and sends it once back online', async () => {
    await join(ANA)
    stop = startSyncing()
    render(<Screen />)
    await act(() => syncNow())
    online = false
    await press('Finish')
    expect(await syncNow()).toBe('later')
    expect(ids(loadProgress())).toEqual(['new'])
    online = true
    await act(async () => window.dispatchEvent(new Event('online')))
    await act(() => syncNow())
    expect(ids(account('ana').facts)).toEqual(['new'])
  })

  it('shows what arrives from another device without a reload', async () => {
    await join(ANA)
    render(<Screen />)
    account('ana').facts.push(lesson('1.2', 2))
    account('ana').settings.set('weeklyGoal', { name: 'weeklyGoal', value: 6, changedAt: '2026-12-01T10:00:00.000Z' })
    await act(() => syncNow())
    expect(screen.getByText('1.2, 6 days')).toBeTruthy()
  })

  it('keeps what happens while an answer is on its way', async () => {
    await join(ANA)
    render(<Screen />)
    account('ana').settings.set('weeklyGoal', { name: 'weeklyGoal', value: 2, changedAt: '2026-12-01T10:00:00.000Z' })
    whileAway = () => {
      screen.getByText('Finish').click()
      screen.getByText('Set goal').click()
    }
    await act(() => syncNow())
    expect(screen.getByText('new, 7 days')).toBeTruthy()
    expect(ids(account('ana').facts)).toEqual(['new'])
    expect(account('ana').settings.get('weeklyGoal')!.value).toBe(7)
  })

  it('fetches everything again after learning a new kind of fact', async () => {
    account('ana').facts.push(lesson('1.1', 1))
    await join(ANA)
    practised()
    writeRecord({ ...readRecord()!, kinds: 0 })
    await syncNow()
    expect(ids(loadProgress())).toEqual(['1.1'])
  })
})

describe('keeping people apart', () => {
  it('waits for a new sign-in when the old one has run out, and loses nothing', async () => {
    await join(ANA)
    render(<Screen />)
    signedIn = null
    await press('Finish')
    expect(await syncNow()).toBe('expired')
    signedIn = 'ana'
    await act(() => syncNow())
    expect(ids(account('ana').facts)).toEqual(['new'])
  })

  it("never sends one player's progress to another", async () => {
    practised(lesson('1.1', 1))
    await join(ANA)
    render(<Screen />)
    signedIn = 'ben'
    await press('Finish')
    expect(await syncNow()).toBe('stranger')
    expect(accounts.has('ben')).toBe(false)
  })

  it('leaves nothing for the next person after forgetting', async () => {
    practised(lesson('1.1', 1))
    prefers({ weeklyGoal: 6, lessonTuning: [40, 45, 50, 55, 59, 64], theme: 'dark' })
    await join(ANA)
    render(<Screen />)
    act(() => forget())
    expect(screen.getByText(', 3 days')).toBeTruthy()
    expect(load().preferences).toEqual({ ...DEFAULT_PREFERENCES, theme: 'dark' })
    signedIn = 'ben'
    await act(() => join(BEN))
    expect(account('ben')).toEqual({ facts: [], settings: new Map() })
    expect(ids(account('ana').facts)).toEqual(['1.1'])
  })

  it('drops an answer that arrives after signing out', async () => {
    account('ana').facts.push(lesson('1.1', 1))
    writeRecord({ player: ANA, last: 0, kinds: 1, waiting: [], changed: {}, bringing: [] })
    whileAway = forget
    expect(await syncNow()).toBe('guest')
    expect(loadProgress()).toEqual([])
  })
})

it('counts only what was earned since, when older progress arrives', async () => {
  const { earnedSince } = await import('../practice/rewards')
  const now = lesson('1.2', 30)
  expect(earnedSince([now, lesson('1.1', 1)], lesson('', 20).at)).toBe(100)
  expect(earnedSince([lesson('1.1', 1)], lesson('', 20).at)).toBe(0)
})
