import { type KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react'
import type { Sounding } from '../audio/usePlayer'
import { describeShape, type Explorer, isInShape, type NeckNote } from '../state/explorer'
import { FRET_COUNT, type Shape } from '../theory/shapes'
import { Contour } from './Contour'
import {
  MARKER_FRETS,
  NECK_BOTTOM,
  NECK_HEIGHT,
  NECK_TOP,
  NECK_WIDTH,
  neckGeometry,
  NUMBER_Y,
} from './geometry'
import { type LabelMode, NoteMarker, placeOf } from './NoteMarker'
import './neck.css'

interface Props {
  view: Explorer
  title: string
  stringNames: string[]
  labels: LabelMode
  leftHanded: boolean
  sounding: Sounding | null
  onSelectShape: (shape: Shape) => void
  onPlayNote: (midi: number, place: string) => void
}

/** The next note in a direction as drawn: along the string, or the closest one on the string above or below. */
export function noteTowards(from: NeckNote, key: string, notes: NeckNote[], leftHanded: boolean): NeckNote | undefined {
  if (key === 'ArrowUp' || key === 'ArrowDown') {
    const string = from.string + (key === 'ArrowUp' ? 1 : -1)
    return notes
      .filter((n) => n.string === string)
      .sort((a, b) => Math.abs(a.fret - from.fret) - Math.abs(b.fret - from.fret))[0]
  }
  const upTheNeck = (key === 'ArrowRight') !== leftHanded
  const onString = notes.filter((n) => n.string === from.string)
  return onString[onString.indexOf(from) + (upTheNeck ? 1 : -1)]
}

const FRETS = Array.from({ length: FRET_COUNT + 1 }, (_, fret) => fret)

export function Neck({ view, title, stringNames, labels, leftHanded, sounding, onSelectShape, onPlayNote }: Props) {
  const { current, previous, next, shapes, notes } = view
  const geometry = useMemo(() => neckGeometry(leftHanded), [leftHanded])
  const { fretX, wireX, stringY, nameX } = geometry
  const scroller = useRef<HTMLDivElement>(null)
  const hasScrolled = useRef(false)

  const repeats = shapes.filter(
    (s) => current && s.number === current.number && s !== current && s !== previous && s !== next,
  )

  // The whole neck is one tab stop. Arrow keys move between notes from there.
  const [focused, setFocused] = useState<string | null>(null)
  const tabStop =
    notes.find((n) => placeOf(n) === focused) ??
    notes.find((n) => n.isRoot && isInShape(current, n)) ??
    notes.find((n) => isInShape(current, n))

  const onNoteKey = (note: NeckNote) => (e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return
    if (e.key === 'Enter' || e.key === ' ') onPlayNote(note.midi, placeOf(note))
    else if (e.key.startsWith('Arrow')) {
      const next = noteTowards(note, e.key, notes, leftHanded)
      if (next) document.getElementById(`note-${placeOf(next)}`)?.focus()
    } else return
    e.preventDefault()
    e.stopPropagation()
  }

  // On narrow screens the neck scrolls sideways, so keep the shape in view.
  const centre = current ? (fretX(current.low) + fretX(current.high)) / 2 : fretX(0)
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

  const place = current
    ? `shape ${current.number}, frets ${current.low} to ${current.high}`
    : 'every note on the neck'

  return (
    <div className="neck-scroller" ref={scroller}>
      <svg
        className="neck"
        viewBox={`0 0 ${NECK_WIDTH} ${NECK_HEIGHT}`}
        role="group"
        aria-label={`${title}, ${place}`}
        aria-describedby="neck-description"
      >
        {previous && (
          <Contour key="previous" shape={previous} geometry={geometry} kind="neighbour" onSelect={() => onSelectShape(previous)} />
        )}
        {next && (
          <Contour key="next" shape={next} geometry={geometry} kind="neighbour" onSelect={() => onSelectShape(next)} />
        )}
        {repeats.map((s) => (
          <Contour key={`repeat-${s.octave}`} shape={s} geometry={geometry} kind="neighbour" onSelect={() => onSelectShape(s)} />
        ))}
        {current && <Contour key="current" shape={current} geometry={geometry} kind="current" />}

        <g className="wires">
          {FRETS.map((fret) => (
            <line
              key={fret}
              className={fret === 0 ? 'nut' : undefined}
              x1={wireX(fret)}
              x2={wireX(fret)}
              y1={NECK_TOP}
              y2={NECK_BOTTOM}
            />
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
            <text key={fret} className={MARKER_FRETS.has(fret) ? 'marker' : undefined} x={fretX(fret)} y={NUMBER_Y} textAnchor="middle">
              {fret}
            </text>
          ))}
        </g>

        <g className="notes">
          {notes.map((note) => (
            <NoteMarker
              key={placeOf(note)}
              note={note}
              x={fretX(note.fret)}
              y={stringY(note.string)}
              inShape={isInShape(current, note)}
              labels={labels}
              sounding={
                sounding !== null &&
                (sounding.place ? sounding.place === placeOf(note) : sounding.midi === note.midi && isInShape(current, note))
              }
              tabStop={note === tabStop}
              onPlay={() => onPlayNote(note.midi, placeOf(note))}
              onFocus={() => setFocused(placeOf(note))}
              onKeyDown={onNoteKey(note)}
            />
          ))}
        </g>
      </svg>
      <p id="neck-description" className="visually-hidden">
        {describeShape(view)}
      </p>
    </div>
  )
}
