import { type KeyboardEvent, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import './picker.css'

export interface PickerOption<T> {
  value: T
  name: string
  /** Quieter text beside the name, e.g. a tuning's notes. */
  detail?: string
  /** Draws a line above, to set an action apart from the choices. */
  separated?: boolean
}

interface Props<T> {
  label: string
  options: readonly PickerOption<T>[]
  value: T
  onChange: (value: T) => void
  /** Which edge of the button the list lines up with. */
  align?: 'start' | 'end'
}

const TYPING_PAUSE_MS = 600
/** Space kept between the list and the sides of the screen. */
const SCREEN_EDGE = 8

/**
 * A list that opens from a piece of text. Used instead of a native select
 * because browsers draw native lists at the size of the text that opens them.
 */
export function Picker<T extends string | number>({ label, options, value, onChange, align = 'start' }: Props<T>) {
  const id = useId()
  const button = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const typed = useRef({ text: '', at: 0 })
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)

  const selected = options.findIndex((o) => o.value === value)
  const optionId = (index: number) => `${id}-${index}`

  const show = () => {
    setActive(Math.max(0, selected))
    setOpen(true)
  }
  const close = () => {
    setOpen(false)
    button.current?.focus()
  }
  const choose = (index: number) => {
    onChange(options[index]!.value)
    close()
  }

  // Lists hang from their button, which on a narrow phone can push them off the side.
  useLayoutEffect(() => {
    const el = list.current
    if (!open || !el) return
    // Leaves out the scrollbar, which `100vw` would count as usable space.
    const width = document.documentElement.clientWidth
    const farEdge = width - SCREEN_EDGE
    if (width > 0) el.style.maxWidth = `${width - SCREEN_EDGE * 2}px`
    const { left, right } = el.getBoundingClientRect()
    if (left < SCREEN_EDGE) el.style.translate = `${SCREEN_EDGE - left}px`
    else if (right > farEdge) el.style.translate = `${farEdge - right}px`

    // Phones hide scrollbars, so a list cut off exactly between two rows looks complete. End on half a row.
    const row = el.firstElementChild?.clientHeight ?? 0
    if (row > 0 && el.scrollHeight > el.clientHeight) {
      const padding = parseFloat(getComputedStyle(el).paddingTop)
      const rows = Math.floor((el.clientHeight - padding) / row - 0.5) + 0.5
      el.style.maxHeight = `${padding + rows * row}px`
    }
  }, [open])

  useEffect(() => {
    if (open) list.current?.focus()
  }, [open])

  useEffect(() => {
    if (open) list.current?.children[active]?.scrollIntoView?.({ block: 'nearest' })
  }, [open, active])

  const findTyped = (key: string) => {
    const now = Date.now()
    const text = (now - typed.current.at < TYPING_PAUSE_MS ? typed.current.text : '') + key.toLowerCase()
    typed.current = { text, at: now }
    const match = options.findIndex((o) => o.name.toLowerCase().startsWith(text))
    if (match >= 0) setActive(match)
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return
    const last = options.length - 1
    if (e.key === 'ArrowDown') setActive(Math.min(active + 1, last))
    else if (e.key === 'ArrowUp') setActive(Math.max(active - 1, 0))
    else if (e.key === 'Home') setActive(0)
    else if (e.key === 'End') setActive(last)
    else if (e.key === 'Enter' || e.key === ' ') choose(active)
    else if (e.key === 'Escape') close()
    else if (e.key.length === 1) findTyped(e.key)
    else return
    e.preventDefault()
    e.stopPropagation()
  }

  return (
    <span className="picker">
      <button
        ref={button}
        type="button"
        className="picker-button"
        aria-label={`${label}: ${options[selected]?.name ?? ''}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        // Keeps focus on the open list, so this click closes it instead of closing and reopening.
        onMouseDown={(e) => open && e.preventDefault()}
        onClick={() => (open ? close() : show())}
        onKeyDown={(e) => {
          if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
          e.preventDefault()
          show()
        }}
      >
        {options[selected]?.name}
      </button>
      {open && (
        <ul
          ref={list}
          id={id}
          className={`picker-list picker-list-${align}`}
          role="listbox"
          aria-label={label}
          aria-activedescendant={optionId(active)}
          tabIndex={-1}
          onKeyDown={onKeyDown}
          onBlur={() => setOpen(false)}
        >
          {options.map((option, i) => (
            <li
              key={option.value}
              id={optionId(i)}
              className={`${i === active ? 'active' : ''} ${option.separated ? 'separated' : ''}`.trim() || undefined}
              role="option"
              aria-selected={i === selected}
              onMouseMove={() => setActive(i)}
              onClick={() => choose(i)}
            >
              {option.name}
              {option.detail && <span className="picker-detail">{option.detail}</span>}
            </li>
          ))}
        </ul>
      )}
    </span>
  )
}
