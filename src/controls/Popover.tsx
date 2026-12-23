import { type ReactNode, useEffect, useRef, useState } from 'react'
import './popover.css'

interface Props {
  /** Names both the button and the panel it opens. */
  label: string
  /** 'menu' is a narrow list of actions. */
  size?: 'panel' | 'menu'
  children: ReactNode
}

/** A button with a small panel of controls. Closes on Escape, on a click elsewhere, or when focus moves on. */
export function Popover({ label, size = 'panel', children }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  return (
    <div
      ref={root}
      className="popover"
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !open) return
        setOpen(false)
        button.current?.focus()
      }}
      onBlur={(e) => {
        // Clicks on plain text inside the panel have no target and are left alone.
        if (e.relatedTarget && !root.current?.contains(e.relatedTarget)) setOpen(false)
      }}
    >
      <button ref={button} type="button" className="quiet" aria-expanded={open} onClick={() => setOpen(!open)}>
        {label}
      </button>
      {open && (
        <div className={size === 'menu' ? 'popover-panel popover-menu' : 'popover-panel'} role="group" aria-label={label}>
          {children}
        </div>
      )}
    </div>
  )
}
