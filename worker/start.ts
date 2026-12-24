import { env } from 'cloudflare:workers'
import { authFor, type Env } from './auth'
import worker from './index'

/**
 * Where Cloudflare starts the server. Setting up sign-in takes about three times what the free plan allows
 * for one request, so it happens here, while starting, which has a limit of its own.
 */
const bindings = env as unknown as Env
// Cloudflare tries out every new version without its database first.
if (bindings.DB) {
  await authFor(bindings).$context
  // Asks who's signed in, as nobody. It needs no database, and code is slow only the first time it runs.
  await authFor(bindings).handler(new Request(`${bindings.BETTER_AUTH_URL}/api/auth/get-session`))
}

export default {
  fetch: (request) => worker.fetch(request, bindings),
} satisfies ExportedHandler
