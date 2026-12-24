import { useSyncExternalStore } from 'react'
import { factWaits } from '../account/record'
import { type Fact, isFact, keyOf } from './facts'

export type { Fact, Rating, Result } from './facts'

/** A fact before it's given a time. */
export type Happening = Fact extends infer F ? (F extends Fact ? Omit<F, 'at'> : never) : never

const STORAGE_KEY = 'groove-tools-progress'
const CHANGED = 'groove-tools:progress'

/** Storage can be blocked or full. Progress still counts until the page closes. */
let unsaved: string | null = null
let last: { text: string; facts: Fact[] } = { text: '[]', facts: [] }

function readText(): string {
  if (unsaved !== null) return unsaved
  try {
    return localStorage.getItem(STORAGE_KEY) ?? '[]'
  } catch {
    return '[]'
  }
}

/** Keeps every fact that still makes sense and drops the rest. The same list is returned until something changes. */
export function loadProgress(): Fact[] {
  const text = readText()
  if (text !== last.text) {
    let saved: unknown
    try {
      saved = JSON.parse(text)
    } catch {
      saved = null
    }
    last = { text, facts: Array.isArray(saved) ? saved.filter(isFact) : [] }
  }
  return last.facts
}

function write(facts: readonly Fact[]): void {
  const text = JSON.stringify(facts)
  try {
    localStorage.setItem(STORAGE_KEY, text)
    unsaved = null
  } catch {
    unsaved = text
  }
  window.dispatchEvent(new Event(CHANGED))
}

/** Adds facts from the account, skipping any that are already here. */
export function addFacts(facts: readonly Fact[]): void {
  const here = loadProgress()
  const keys = new Set(here.map(keyOf))
  const added = facts.filter((f) => isFact(f) && !keys.has(keyOf(f)))
  // In order of time, as if it had all happened here.
  if (added.length) write([...here, ...added].sort((a, b) => a.at.localeCompare(b.at)))
}

export const clearProgress = (): void => write([])

function record(happening: Happening): void {
  const fact = { ...happening, at: new Date().toISOString() } as Fact
  write([...loadProgress(), fact])
  factWaits(fact)
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener(CHANGED, onChange)
  // Another tab.
  window.addEventListener('storage', onChange)
  return () => {
    window.removeEventListener(CHANGED, onChange)
    window.removeEventListener('storage', onChange)
  }
}

export const useProgress = () => ({ facts: useSyncExternalStore(subscribe, loadProgress), record })

export const finishedLessons = (facts: readonly Fact[]): Set<string> =>
  new Set(facts.filter((f) => f.type === 'lesson').map((f) => f.id))
