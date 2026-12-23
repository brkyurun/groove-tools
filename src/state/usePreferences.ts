import { useEffect, useState } from 'react'
import { load, type Preferences, save } from './storage'

/** Personal settings, shared by every mode and saved in this browser. */
export function usePreferences() {
  const [preferences, setPreferences] = useState(() => load().preferences)

  useEffect(() => {
    const { dataset } = document.documentElement
    if (preferences.theme === 'system') delete dataset.theme
    else dataset.theme = preferences.theme
  }, [preferences.theme])

  return {
    preferences,
    prefer: (part: Partial<Preferences>) => {
      setPreferences((p) => ({ ...p, ...part }))
      // Only what changed, so another open tab's choices aren't undone.
      save({ preferences: { ...load().preferences, ...part } })
    },
  }
}
