import { useEffect, useMemo, useState } from 'react'
import { DEFAULT_SELECTION, explore, type Selection } from './explorer'
import { load, type Preferences, save } from './storage'
import { readLink, writeLink } from './url'

/** A link wins over the last saved view, which wins over the defaults. */
function start(): { selection: Selection; preferences: Preferences } {
  const saved = load()
  return {
    selection: readLink(window.location.search) ?? readLink(saved.link) ?? DEFAULT_SELECTION,
    preferences: saved.preferences,
  }
}

/** Everything the player can change, kept in step with the address bar and this browser's storage. */
export function useExplorer() {
  const [initial] = useState(start)
  const [selection, setSelection] = useState(initial.selection)
  const [preferences, setPreferences] = useState(initial.preferences)

  const view = useMemo(() => explore(selection), [selection])
  const link = writeLink(selection, view)

  useEffect(() => {
    if (window.location.search !== link) window.history.replaceState(null, '', link)
  }, [link])

  useEffect(() => save({ preferences, link }), [preferences, link])

  useEffect(() => {
    const { dataset } = document.documentElement
    if (preferences.theme === 'system') delete dataset.theme
    else dataset.theme = preferences.theme
  }, [preferences.theme])

  return {
    selection,
    view,
    preferences,
    change: (part: Partial<Selection>) => setSelection((s) => ({ ...s, ...part })),
    prefer: (part: Partial<Preferences>) => setPreferences((p) => ({ ...p, ...part })),
  }
}
