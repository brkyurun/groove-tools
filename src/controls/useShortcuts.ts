import { useEffect, useRef } from 'react'

/** Shown in Settings. `keys` are matched against KeyboardEvent.key. */
export const SHORTCUTS = [
  { id: 'play', keys: [' '], shown: 'Space', does: 'Play or stop' },
  { id: 'left', keys: ['ArrowLeft'], shown: '←', does: 'Shape to the left' },
  { id: 'right', keys: ['ArrowRight'], shown: '→', does: 'Shape to the right' },
  { id: 'slower', keys: ['-'], shown: '−', does: 'Slower' },
  { id: 'faster', keys: ['+', '='], shown: '+', does: 'Faster' },
  { id: 'loop', keys: ['l'], shown: 'L', does: 'Loop' },
  { id: 'click', keys: ['c'], shown: 'C', does: 'Click' },
  { id: 'labels', keys: ['n'], shown: 'N', does: 'Names, degrees or roots' },
] as const

export type ShortcutId = (typeof SHORTCUTS)[number]['id']

/** Single keys that work anywhere on the page, except where the focused control needs them itself. */
export function useShortcuts(enabled: boolean, actions: Record<ShortcutId, () => void>) {
  const latest = useRef(actions)
  latest.current = actions

  useEffect(() => {
    if (!enabled) return
    // A button clicked with the mouse keeps focus. Space should then still play,
    // rather than press that button again. For someone tabbing around, it presses the button.
    let usingPointer = false
    const onPointerDown = () => {
      usingPointer = true
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Tab') usingPointer = false
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return
      const shortcut = SHORTCUTS.find((s) => (s.keys as readonly string[]).includes(e.key.toLowerCase()) || (s.keys as readonly string[]).includes(e.key))
      if (!shortcut || (e.repeat && shortcut.id === 'play')) return

      const focused = document.activeElement
      if (focused?.closest('input, textarea, select, [contenteditable], [role="listbox"]')) return
      if (e.key === ' ' && focused instanceof HTMLElement && focused.closest('button, a')) {
        if (!usingPointer) return
        // Some browsers press the focused button when the key comes back up.
        focused.blur()
      }
      e.preventDefault()
      latest.current[shortcut.id]()
    }
    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [enabled])
}
