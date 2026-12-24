import { useEffect, useState } from 'react'
import { settingsWait } from '../account/record'
import { load, type Preferences, save } from './storage'
import type { SyncedSettings } from './synced'

const CHANGED = 'groove-tools:preferences'

// Only what changed, so another open tab's choices aren't undone.
const store = (part: Partial<Preferences>) => save({ preferences: { ...load().preferences, ...part } })

/** Takes over settings from the account, and shows them at once. */
export function adoptSettings(part: Partial<SyncedSettings>): void {
  store(part)
  window.dispatchEvent(new CustomEvent(CHANGED, { detail: part }))
}

/** Personal settings, shared by every mode and saved in this browser. */
export function usePreferences() {
  const [preferences, setPreferences] = useState(() => load().preferences)

  useEffect(() => {
    const onChange = (event: Event) => setPreferences((p) => ({ ...p, ...(event as CustomEvent<Partial<SyncedSettings>>).detail }))
    window.addEventListener(CHANGED, onChange)
    return () => window.removeEventListener(CHANGED, onChange)
  }, [])

  useEffect(() => {
    const { dataset } = document.documentElement
    if (preferences.theme === 'system') delete dataset.theme
    else dataset.theme = preferences.theme
  }, [preferences.theme])

  return {
    preferences,
    prefer: (part: Partial<Preferences>) => {
      setPreferences((p) => ({ ...p, ...part }))
      store(part)
      settingsWait(Object.keys(part))
    },
  }
}
