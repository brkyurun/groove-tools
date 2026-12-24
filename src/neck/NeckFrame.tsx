import { type ReactNode, useEffect, useRef } from 'react'
import { FRET_COUNT } from '../theory/shapes'
import { MARKER_FRETS, NECK_WIDTH, type NeckGeometry } from './geometry'
import './neck.css'

interface Props {
  geometry: NeckGeometry
  stringNames: string[]
  label: string
  /** The neck in words, for people who can't see it. */
  description?: string
  /** Kept in view when the neck is wider than the screen. */
  centre: number
  /** Drawn behind the strings. */
  behind?: ReactNode
  children: ReactNode
}

const FRETS = Array.from({ length: FRET_COUNT + 1 }, (_, fret) => fret)

/** The bare neck: wires, strings, names and numbers. */
export function NeckFrame({ geometry, stringNames, label, description = '', centre, behind, children }: Props) {
  const { fretX, wireX, stringY, nameX, top, bottom, height, numberY } = geometry
  const scroller = useRef<HTMLDivElement>(null)
  const hasScrolled = useRef(false)

  useEffect(() => {
    const el = scroller.current
    if (!el || el.scrollWidth <= el.clientWidth) return
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollTo({
      left: (centre / NECK_WIDTH) * el.scrollWidth - el.clientWidth / 2,
      behavior: calm || !hasScrolled.current ? 'auto' : 'smooth',
    })
    hasScrolled.current = true
  }, [centre])

  return (
    <div className="neck-scroller" ref={scroller}>
      <svg
        className="neck"
        viewBox={`0 0 ${NECK_WIDTH} ${height}`}
        role="group"
        aria-label={label}
        aria-describedby="neck-description"
      >
        {behind}
        <g className="wires">
          {FRETS.map((fret) => (
            <line key={fret} className={fret === 0 ? 'nut' : undefined} x1={wireX(fret)} x2={wireX(fret)} y1={top} y2={bottom} />
          ))}
        </g>
        <g className="strings">
          {stringNames.map((_, s) => (
            <line key={s} x1={fretX(0)} x2={wireX(FRET_COUNT)} y1={stringY(s)} y2={stringY(s)} />
          ))}
        </g>
        <g className="string-names">
          {stringNames.map((name, s) => (
            <text key={s} x={nameX} y={stringY(s)} textAnchor="middle" dominantBaseline="central">
              {name}
            </text>
          ))}
        </g>
        <g className="fret-numbers">
          {FRETS.slice(1).map((fret) => (
            <text key={fret} className={MARKER_FRETS.has(fret) ? 'marker' : undefined} x={fretX(fret)} y={numberY} textAnchor="middle">
              {fret}
            </text>
          ))}
        </g>
        {children}
      </svg>
      <p id="neck-description" className="visually-hidden">
        {description}
      </p>
    </div>
  )
}
