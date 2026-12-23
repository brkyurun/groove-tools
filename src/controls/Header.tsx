import type { ReactNode } from 'react'
import type { ModeProps } from '../App'
import { goTo, type Route } from '../state/route'
import { Settings } from './Settings'
import './header.css'

const MODES: { name: string; route: Route }[] = [
  { name: 'Free', route: { mode: 'free' } },
  { name: 'Practice', route: { mode: 'practice', activity: null } },
  { name: 'Learn', route: { mode: 'learn', lesson: null, step: 0 } },
]

interface Props extends ModeProps {
  mode: Route['mode']
  /** Actions that belong to this mode. */
  children?: ReactNode
}

export function Header({ mode, preferences, prefer, children }: Props) {
  return (
    <header className="bar">
      <span className="wordmark">Groove Tools</span>
      <nav className="modes" aria-label="Modes">
        {MODES.map(({ name, route }) => (
          <button
            key={name}
            type="button"
            className="quiet"
            aria-current={route.mode === mode ? 'page' : undefined}
            onClick={() => goTo(route)}
          >
            {name}
          </button>
        ))}
      </nav>
      <div className="choices">
        {children}
        <Settings preferences={preferences} onChange={prefer} />
      </div>
    </header>
  )
}
