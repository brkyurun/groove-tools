import { useEffect, useState } from 'react'
import { type Caption, saveImage } from '../export/image'
import { Popover } from './Popover'

export function Share({ caption }: { caption: Caption }) {
  return (
    <Popover label="Share" size="menu">
      <Action name="Copy link" done="Link copied" failed="Copy failed" run={() => navigator.clipboard.writeText(window.location.href)} />
      <Action name="Save image" done="Image saved" failed="Saving failed" run={() => saveImage(caption)} />
      <button type="button" className="quiet" onClick={() => window.print()}>
        Print
      </button>
    </Popover>
  )
}

interface ActionProps {
  name: string
  done: string
  failed: string
  /** Resolves to false when there is nothing to report, such as when it was cancelled. */
  run: () => Promise<boolean | void>
}

/** A button that says for a moment how it went. */
function Action({ name, done, failed, run }: ActionProps) {
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!message) return
    const timer = setTimeout(() => setMessage(null), 2000)
    return () => clearTimeout(timer)
  }, [message])

  const start = async () => {
    try {
      if ((await run()) !== false) setMessage(done)
    } catch {
      setMessage(failed)
    }
  }

  return (
    <button type="button" className="quiet" onClick={start}>
      <span aria-live="polite">{message ?? name}</span>
    </button>
  )
}
