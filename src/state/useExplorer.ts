import { useEffect, useMemo, useState } from 'react'
import { DEFAULT_SELECTION, explore, type Selection } from './explorer'
import { load, save } from './storage'
import { readLink, writeLink } from './url'

/** What Free mode shows, kept in step with the address bar. A link wins over the last view, which wins over the defaults. */
export function useExplorer() {
  const [selection, setSelection] = useState(
    () => readLink(window.location.search) ?? readLink(load().link) ?? DEFAULT_SELECTION,
  )
  const view = useMemo(() => explore(selection), [selection])
  const link = writeLink(selection, view)

  useEffect(() => {
    if (window.location.search !== link) window.history.replaceState(null, '', link)
    save({ link })
  }, [link])

  return { selection, view, change: (part: Partial<Selection>) => setSelection((s) => ({ ...s, ...part })) }
}
