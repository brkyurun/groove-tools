import { type BetterAuthOptions, betterAuth } from 'better-auth'

export interface Env {
  DB: D1Database
  /** Counts requests from one person or address. Counts are kept by Cloudflare, not in our database. */
  LIMIT_SYNC: RateLimit
  LIMIT_AUTH: RateLimit
  /** The address people use, such as https://groove-tools.berkayurun.dev. */
  BETTER_AUTH_URL: string
  BETTER_AUTH_SECRET: string
  GOOGLE_CLIENT_ID: string
  GOOGLE_CLIENT_SECRET: string
}

const DAY = 60 * 60 * 24

/** Never used, so never kept. */
const NO_TOKENS = { accessToken: null, refreshToken: null, idToken: null, accessTokenExpiresAt: null, refreshTokenExpiresAt: null }

/** Google sign-in only. What we don't need about a person is dropped before it's saved. */
export const authOptions = (env: Env) =>
  ({
    appName: 'Groove Tools',
    baseURL: env.BETTER_AUTH_URL,
    basePath: '/api/auth',
    secret: env.BETTER_AUTH_SECRET,
    database: env.DB,
    socialProviders: {
      google: { clientId: env.GOOGLE_CLIENT_ID, clientSecret: env.GOOGLE_CLIENT_SECRET, prompt: 'select_account' },
    },
    account: { updateAccountOnSignIn: false },
    session: { expiresIn: 60 * DAY, updateAge: DAY },
    user: { deleteUser: { enabled: true } },
    databaseHooks: {
      user: { create: { before: async (user) => ({ data: { ...user, image: null } }) } },
      session: { create: { before: async (session) => ({ data: { ...session, ipAddress: null, userAgent: null } }) } },
      account: { create: { before: async (account) => ({ data: { ...account, ...NO_TOKENS } }) } },
    },
    // Cloudflare counts requests before they get here, see index.ts.
    rateLimit: { enabled: false },
    advanced: {
      ipAddress: { ipAddressHeaders: ['cf-connecting-ip'] },
      // Better Auth turns these two checks off by itself under test. Saying so keeps them on everywhere.
      disableOriginCheck: false,
      disableCSRFCheck: false,
      // Looking through the whole database on every start costs more than the free plan allows. A test checks the tables instead.
      database: { validateSchema: false },
    },
    // Only for errors so early that Better Auth doesn't know yet where somebody came from.
    onAPIError: { errorURL: `${env.BETTER_AUTH_URL}/?account=failed` },
    telemetry: { enabled: false },
  }) satisfies BetterAuthOptions

const build = (env: Env) => betterAuth(authOptions(env))
const built = new WeakMap<D1Database, ReturnType<typeof build>>()

/** Setting it up takes a few milliseconds, and Cloudflare allows ten for a whole request, so it's kept for the next ones. */
export function authFor(env: Env): ReturnType<typeof build> {
  const auth = built.get(env.DB) ?? build(env)
  built.set(env.DB, auth)
  return auth
}
