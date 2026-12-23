import { useSyncExternalStore } from 'react'

/** Which screen the address describes. Free mode has no `mode`, so links from before there were modes still open it. */
export const ACTIVITIES = ['session', 'recall', 'connect', 'jam'] as const
export type Activity = (typeof ACTIVITIES)[number]

export type Route =
  | { mode: 'free' }
  | { mode: 'practice'; activity: Activity | null }
  | { mode: 'learn'; lesson: string | null; step: number }

export function readRoute(search: string): Route {
  const params = new URLSearchParams(search)
  if (params.get('mode') === 'practice') {
    return { mode: 'practice', activity: ACTIVITIES.find((a) => a === params.get('do')) ?? null }
  }
  if (params.get('mode') !== 'learn') return { mode: 'free' }
  const step = Number(params.get('step'))
  return { mode: 'learn', lesson: params.get('lesson'), step: Number.isInteger(step) && step > 0 ? step : 0 }
}

export function writeRoute(route: Route): string {
  if (route.mode === 'free') return '/'
  const params = new URLSearchParams({ mode: route.mode })
  if (route.mode === 'practice') {
    if (route.activity) params.set('do', route.activity)
  } else if (route.lesson) {
    params.set('lesson', route.lesson)
    if (route.step > 0) params.set('step', String(route.step))
  }
  return `/?${params}`
}

const CHANGED = 'groove-tools:route'

/** Goes to another screen. The Back button returns, unless `replace` is set. */
export function goTo(route: Route, { replace = false } = {}): void {
  const address = writeRoute(route)
  if (replace) window.history.replaceState(null, '', address)
  else window.history.pushState(null, '', address)
  window.dispatchEvent(new Event(CHANGED))
  if (!replace) window.scrollTo(0, 0)
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener('popstate', onChange)
  window.addEventListener(CHANGED, onChange)
  return () => {
    window.removeEventListener('popstate', onChange)
    window.removeEventListener(CHANGED, onChange)
  }
}

// Free mode rewrites its own address as shapes change. Comparing routes as text
// means that doesn't count as moving to another screen.
const current = () => writeRoute(readRoute(window.location.search))

export const useRoute = (): Route => readRoute(new URL(useSyncExternalStore(subscribe, current), 'http://x').search)
