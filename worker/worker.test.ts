import { betterAuth } from 'better-auth'
import { testUtils } from 'better-auth/plugins'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { getPlatformProxy } from 'wrangler'
import accounts from '../migrations/0001_accounts.sql?raw'
import syncing from '../migrations/0002_sync.sql?raw'
import type { SyncAnswer } from '../src/state/sync-messages'
import { authOptions, type Env } from './auth'
import worker from './index'
import { MOST_BYTES, MOST_KEPT, MOST_RETURNED, MOST_SENT, sync } from './sync'

// A real database of the kind Cloudflare runs, empty and only for these tests.
const HOME = 'https://groove.test'
const lets = () => ({ limit: vi.fn(async () => ({ success: true })) })
let env: Env
let stop: () => Promise<void>

beforeAll(async () => {
  const proxy = await getPlatformProxy<{ DB: D1Database }>({ persist: false })
  stop = proxy.dispose
  env = {
    DB: proxy.env.DB,
    LIMIT_SYNC: lets(),
    LIMIT_AUTH: lets(),
    BETTER_AUTH_URL: HOME,
    BETTER_AUTH_SECRET: 'only-for-tests-only-for-tests-only',
    GOOGLE_CLIENT_ID: 'client',
    GOOGLE_CLIENT_SECRET: 'secret',
  }
  const statements = `${accounts}\n${syncing}`.replace(/--.*$/gm, '').split(';').map((s) => s.trim()).filter(Boolean)
  await env.DB.batch(statements.map((s) => env.DB.prepare(s)))
}, 30_000)
afterAll(() => stop())
beforeEach(async () => {
  await env.DB.prepare('delete from user').run()
  env.LIMIT_SYNC = lets()
  env.LIMIT_AUTH = lets()
})

const testAuth = () => betterAuth({ ...authOptions(env), plugins: [testUtils()] })

async function signIn(email: string) {
  const { test } = await testAuth().$context
  const user = await test.saveUser(test.createUser({ email, name: email }))
  const { headers } = await test.login({ userId: user.id })
  return { id: user.id, cookie: headers.get('cookie')! }
}

const send = (request: Request) => worker.fetch!(request as never, env, {} as never) as Promise<Response>

interface Options {
  body?: unknown
  raw?: string
  headers?: Record<string, string>
}
const post = (cookie: string | null, { body, raw, headers = {} }: Options) =>
  send(
    new Request(`${HOME}/api/sync`, {
      method: 'POST',
      headers: { origin: HOME, 'content-type': 'application/json', ...(cookie ? { cookie } : {}), ...headers },
      body: raw ?? JSON.stringify(body),
    }),
  )

const ask = (player: string, part = {}) => ({ player, after: 0, facts: [], settings: [], ...part })
const lesson = (id: string, minute: number) => ({ type: 'lesson', id, at: new Date(Date.UTC(2026, 11, 1, 10, minute)).toISOString(), rating: 'close' })
const count = async (table: string) => (await env.DB.prepare(`select count(*) as n from "${table}"`).first<{ n: number }>())!.n

describe('syncing', () => {
  it('stores a fact once, however often it is sent', async () => {
    const { id, cookie } = await signIn('a@example.com')
    const facts = [lesson('1.1', 1), lesson('1.2', 2), lesson('1.1', 1)]
    for (let i = 0; i < 3; i++) {
      const answer = (await (await post(cookie, { body: ask(id, { facts }) })).json()) as SyncAnswer
      expect(answer.facts).toEqual([facts[0], facts[1]])
    }
    expect(await count('fact')).toBe(2)
  })

  it('leaves two devices with the same facts, whichever sends first', async () => {
    const { id, cookie } = await signIn('a@example.com')
    const laptop = { last: 0, has: new Set<string>() }
    const phone = { last: 0, has: new Set<string>() }
    const turn = async (device: typeof laptop, facts: object[]) => {
      const answer = (await (await post(cookie, { body: ask(id, { after: device.last, facts }) })).json()) as SyncAnswer
      for (const f of answer.facts) device.has.add(`${f.at} ${f.id}`)
      device.last = answer.last
    }
    await turn(phone, [lesson('2.1', 30)])
    // Done earlier, but sent later.
    await turn(laptop, [lesson('1.1', 1), lesson('1.2', 2)])
    await turn(phone, [])
    await Promise.all([turn(phone, [lesson('2.2', 40)]), turn(laptop, [lesson('1.3', 3)])])
    await turn(phone, [])
    await turn(laptop, [])
    expect([...laptop.has].sort()).toEqual([...phone.has].sort())
    expect(laptop.has.size).toBe(5)
  })

  it('returns a long history in parts', async () => {
    const { id, cookie } = await signIn('a@example.com')
    const all = Array.from({ length: MOST_RETURNED + 200 }, (_, i) => lesson('1.1', i))
    for (let i = 0; i < all.length; i += MOST_SENT) await post(cookie, { body: ask(id, { after: 9999, facts: all.slice(i, i + MOST_SENT) }) })
    const first = (await (await post(cookie, { body: ask(id) })).json()) as SyncAnswer
    expect([first.facts.length, first.more]).toEqual([MOST_RETURNED, true])
    const rest = (await (await post(cookie, { body: ask(id, { after: first.last }) })).json()) as SyncAnswer
    expect([rest.facts.length, rest.more]).toEqual([200, false])
  })

  it('stops storing when an account is full, and carries on answering', async () => {
    const { id } = await signIn('a@example.com')
    await env.DB.prepare(`insert into fact values (?, ?, 'lesson', 'x', '2020-01-01T00:00:00.000Z', '{"rating":"close"}')`).bind(id, MOST_KEPT - 1).run()
    const facts = [lesson('1.1', 1), lesson('1.2', 2)] as never
    const answer = await sync(env.DB, id, { player: id, after: MOST_KEPT - 1, facts, settings: [] })
    expect(answer.facts.map((f) => f.id)).toEqual(['1.1'])
  })

  it('keeps the newest change to a setting, and distrusts clocks that run ahead', async () => {
    const { id, cookie } = await signIn('a@example.com')
    const set = async (value: unknown, changedAt: string) => {
      const body = ask(id, { settings: [{ name: 'weeklyGoal', value, changedAt }] })
      return ((await (await post(cookie, { body })).json()) as SyncAnswer).settings[0]!
    }
    expect((await set(4, '2026-12-02T10:00:00.000Z')).value).toBe(4)
    expect((await set(2, '2026-12-01T10:00:00.000Z')).value).toBe(4)
    expect((await set(5, '2026-12-03T10:00:00.000Z')).value).toBe(5)
    expect((await set(6, '2099-01-01T00:00:00.000Z')).changedAt <= new Date().toISOString()).toBe(true)
  })

  it('skips what is damaged and keeps the rest', async () => {
    const { id, cookie } = await signIn('a@example.com')
    const good = lesson('1.1', 1)
    const facts = [null, 7, { ...good, rating: 'great' }, { ...good, at: '2026-12-01' }, { ...good, id: 'x'.repeat(101) }, { ...good, extra: 'x' }]
    const settings = [{ name: 'theme', value: 'dark', changedAt: good.at }, { name: 'weeklyGoal', value: 70, changedAt: good.at }]
    const answer = (await (await post(cookie, { body: ask(id, { facts, settings }) })).json()) as SyncAnswer
    expect(answer).toMatchObject({ facts: [good], settings: [] })
    expect(answer.facts[0]).not.toHaveProperty('extra')
  })
})

describe('keeping people apart', () => {
  it('never shows or changes anything of somebody else', async () => {
    const [a, b] = [await signIn('a@example.com'), await signIn('b@example.com')]
    const fact = lesson('1.1', 1)
    const setting = { name: 'weeklyGoal', value: 6, changedAt: fact.at }
    await post(a.cookie, { body: ask(a.id, { facts: [fact], settings: [setting] }) })
    expect(await (await post(b.cookie, { body: ask(b.id) })).json()).toEqual({ facts: [], last: 0, more: false, settings: [] })

    // The same fact can belong to both.
    await post(b.cookie, { body: ask(b.id, { facts: [fact], settings: [{ ...setting, value: 1, changedAt: '2026-12-05T00:00:00.000Z' }] }) })
    const answer = (await (await post(a.cookie, { body: ask(a.id) })).json()) as SyncAnswer
    expect(answer.settings[0]!.value).toBe(6)
    expect(await count('fact')).toBe(2)
  })

  it("refuses to mix one player's browser with another's account", async () => {
    const [a, b] = [await signIn('a@example.com'), await signIn('b@example.com')]
    expect((await post(b.cookie, { body: ask(a.id, { facts: [lesson('1.1', 1)] }) })).status).toBe(409)
    expect(await count('fact')).toBe(0)
  })
})

describe('refusing', () => {
  it('needs a sign-in, our own pages and the right kind of request', async () => {
    const { id, cookie } = await signIn('a@example.com')
    const body = ask(id)
    expect((await post(null, { body })).status).toBe(401)
    expect((await post(`${cookie}x`, { body })).status).toBe(401)
    expect((await post(cookie, { body, headers: { origin: 'https://elsewhere.test' } })).status).toBe(403)
    expect((await post(cookie, { raw: '{' })).status).toBe(400)
    for (const wrong of [null, [], { ...body, after: -1 }, { ...body, facts: 'x' }, { ...body, facts: Array(MOST_SENT + 1).fill(null) }]) {
      expect((await post(cookie, { body: wrong })).status).toBe(400)
    }
    expect((await post(cookie, { raw: ' '.repeat(MOST_BYTES + 1) })).status).toBe(413)
    expect((await send(new Request(`${HOME}/api/sync`, { headers: { cookie } }))).status).toBe(405)
  })

  it('stops too many requests before touching the database', async () => {
    const { id, cookie } = await signIn('a@example.com')
    env.LIMIT_SYNC.limit = async () => ({ success: false })
    expect((await post(cookie, { body: ask(id, { facts: [lesson('1.1', 1)] }) })).status).toBe(429)
    env.LIMIT_AUTH.limit = async () => ({ success: false })
    expect((await send(new Request(`${HOME}/api/auth/get-session`, { headers: { cookie } }))).status).toBe(429)
    expect(await count('fact')).toBe(0)
  })

  it('opens only the parts of sign-in the app uses', async () => {
    for (const path of ['sign-up/email', 'sign-in/email', 'update-user', 'list-accounts', 'change-email']) {
      expect((await send(new Request(`${HOME}/api/auth/${path}`, { method: 'POST', body: '{}' }))).status).toBe(404)
    }
    expect((await send(new Request(`${HOME}/api/other`))).status).toBe(404)
  })
})

describe('accounts', () => {
  // Better Auth would check this on every start, which takes too long online, so it's off there.
  it('has every table and column Better Auth writes to', async () => {
    const options = authOptions(env)
    const checked = { ...options, advanced: { ...options.advanced, database: { validateSchema: true } } }
    const asNobody = { headers: new Headers() }
    await expect(betterAuth(checked).api.getSession(asNobody)).resolves.toBeNull()
    const missing = { ...options.user, additionalFields: { nickname: { type: 'string' as const, required: false } } }
    await expect(betterAuth({ ...checked, user: missing }).api.getSession(asNobody)).rejects.toThrow('user.nickname')
  })

  const auth = (path: string, cookie: string | null, method = 'POST', body: unknown = {}) =>
    send(
      new Request(`${HOME}/api/auth/${path}`, {
        method,
        headers: { origin: HOME, 'content-type': 'application/json', ...(cookie ? { cookie } : {}) },
        body: method === 'POST' ? JSON.stringify(body) : undefined,
      }),
    )

  it('keeps no photo, no Google tokens, no address and no browser details', async () => {
    const { internalAdapter } = await testAuth().$context
    const { user } = await internalAdapter.createOAuthUser(
      { email: 'a@example.com', name: 'A', emailVerified: true, image: 'https://photo.test/a.png' },
      { providerId: 'google', accountId: '123', accessToken: 'access', refreshToken: 'refresh', idToken: 'id', scope: 'openid' },
    )
    await internalAdapter.createSession(user.id, false, { ipAddress: '1.2.3.4', userAgent: 'Browser' })
    expect(await env.DB.prepare('select image from user').first()).toEqual({ image: null })
    expect(await env.DB.prepare('select accessToken, refreshToken, idToken from account').first()).toEqual({ accessToken: null, refreshToken: null, idToken: null })
    expect(await env.DB.prepare('select ipAddress, userAgent from session').first()).toEqual({ ipAddress: null, userAgent: null })
  })

  it('sends people to Google, and back only to us', async () => {
    const { url } = (await (await auth('sign-in/social', null, 'POST', { provider: 'google', callbackURL: '/?mode=learn' })).json()) as { url: string }
    const google = new URL(url)
    expect(google.host).toBe('accounts.google.com')
    expect(google.searchParams.get('redirect_uri')).toBe(`${HOME}/api/auth/callback/google`)
    expect(google.searchParams.get('scope')!.split(' ').sort()).toEqual(['email', 'openid', 'profile'])
    expect((await auth('sign-in/social', null, 'POST', { provider: 'google', callbackURL: 'https://elsewhere.test/' })).status).toBe(403)
  })

  it('brings people back to the app when Google sends an error', async () => {
    const response = await auth('callback/google?error=access_denied&state=unknown', null, 'GET')
    expect(response.status).toBe(302)
    const back = new URL(response.headers.get('location')!)
    expect([back.origin, back.pathname, back.searchParams.get('account')]).toEqual([HOME, '/', 'failed'])
  })

  it('needs a recent sign-in to delete an account', async () => {
    const { id, cookie } = await signIn('a@example.com')
    await env.DB.prepare('update session set createdAt = ?').bind(new Date(Date.now() - 2 * 86_400_000).toISOString()).run()
    expect((await post(cookie, { body: ask(id) })).status).toBe(200)
    const response = await auth('delete-user', cookie)
    expect([response.status, ((await response.json()) as { code: string }).code]).toEqual([400, 'SESSION_EXPIRED'])
    expect(await count('user')).toBe(1)
  })

  it('signs out for good', async () => {
    const { id, cookie } = await signIn('a@example.com')
    expect((await auth('sign-out', cookie)).status).toBe(200)
    expect((await post(cookie, { body: ask(id) })).status).toBe(401)
  })

  it('leaves nothing behind when an account is deleted', async () => {
    const [a, b] = [await signIn('a@example.com'), await signIn('b@example.com')]
    const part = { facts: [lesson('1.1', 1)], settings: [{ name: 'weeklyGoal', value: 6, changedAt: lesson('', 1).at }] }
    for (const { id, cookie } of [a, b]) await post(cookie, { body: ask(id, part) })
    expect((await auth('delete-user', a.cookie)).status).toBe(200)
    for (const table of ['user', 'session', 'fact', 'setting']) expect([table, await count(table)]).toEqual([table, 1])
  })
})
