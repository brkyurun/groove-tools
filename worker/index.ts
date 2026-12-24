import { authFor, type Env } from './auth'
import { MOST_BYTES, readSyncRequest, sync } from './sync'

/** The only parts of Better Auth the app uses. The rest stays closed. */
const AUTH_PATHS = new Set(['sign-in/social', 'callback/google', 'get-session', 'sign-out', 'delete-user'].map((path) => `/api/auth/${path}`))

const answer = (body: unknown, status = 200) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } })
const refuse = (status: number, error: string) => answer({ error }, status)

async function handleSync(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'POST') return refuse(405, 'Use POST')
  // Browsers always say where a POST comes from. Anything but our own pages is refused.
  if (request.headers.get('origin') !== new URL(env.BETTER_AUTH_URL).origin) return refuse(403, 'Wrong origin')
  if (Number(request.headers.get('content-length') ?? 0) > MOST_BYTES) return refuse(413, 'Too much at once')

  const session = await authFor(env).api.getSession({ headers: request.headers })
  if (!session) return refuse(401, 'Not signed in')
  if (!(await env.LIMIT_SYNC.limit({ key: session.user.id })).success) return refuse(429, 'Too many requests')

  const text = await request.text()
  if (text.length > MOST_BYTES) return refuse(413, 'Too much at once')
  let body: unknown
  try {
    body = JSON.parse(text)
  } catch {
    return refuse(400, 'Not JSON')
  }
  const wanted = readSyncRequest(body, new Date())
  if (!wanted) return refuse(400, 'Not a sync request')
  if (wanted.player !== session.user.id) return refuse(409, 'Somebody else is signed in')
  return answer(await sync(env.DB, session.user.id, wanted))
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url)
    if (pathname === '/api/sync') return handleSync(request, env)
    if (AUTH_PATHS.has(pathname)) {
      const { success } = await env.LIMIT_AUTH.limit({ key: request.headers.get('cf-connecting-ip') ?? 'unknown' })
      return success ? authFor(env).handler(request) : refuse(429, 'Too many requests')
    }
    return refuse(404, 'Not found')
  },
} satisfies ExportedHandler<Env>
