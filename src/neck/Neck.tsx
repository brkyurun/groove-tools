import { type KeyboardEvent, useMemo, useState } from 'react'
import type { Heard } from '../audio/player'
import { describeShape, type Explorer, isInShape, type NeckNote } from '../state/explorer'
import type { Shape } from '../theory/shapes'
import { Contour } from './Contour'
import { neckGeometry } from './geometry'
import { NeckFrame } from './NeckFrame'
import { type LabelMode, NoteMarker, placeOf } from './NoteMarker'

interface Props {
  view: Explorer
  title: string
  stringNames: string[]
  labels: LabelMode
  leftHanded: boolean
  sounding: Heard | null
  /** Which notes are drawn in full. Left out, it's the notes of the shape. */
  isMarked?: (note: NeckNote) => boolean
  /** Another shape to draw faintly beside the current one. */
  alongside?: Shape
  /** Lets faint shapes be clicked. Left out, only the current shape is drawn. */
  onSelectShape?: (shape: Shape) => void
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

export function Neck({ view, title, stringNames, labels, leftHanded, sounding, isMarked, alongside, onSelectShape, onPlayNote }: Props) {
  const { current, previous, next, shapes, notes } = view
  const geometry = useMemo(() => neckGeometry(leftHanded, stringNames.length), [leftHanded, stringNames.length])
  const { fretX, stringY } = geometry
  const marked = isMarked ?? ((note: NeckNote) => isInShape(current, note))

  const repeats = shapes.filter(
    (s) => current && s.number === current.number && s !== current && s !== previous && s !== next,
  )
  // A single string runs further than a phone can show, so it follows the half being played.
  const isOneString = !current && notes.every((n) => n.string === 0)
  const isHigh = isOneString && notes.some((n) => n.fret > 6 && sounding?.pitches.includes(n.midi))
  const centre = current ? (fretX(current.low) + fretX(current.high)) / 2 : fretX(isHigh ? 9 : 0)

  // The whole neck is one tab stop. Arrow keys move between notes from there.
  const [focused, setFocused] = useState<string | null>(null)
  const tabStop =
    notes.find((n) => placeOf(n) === focused) ??
    notes.find((n) => n.isRoot && marked(n)) ??
    notes.find(marked) ??
    notes[0]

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

  const place = current
    ? `shape ${current.number}, frets ${current.low} to ${current.high}`
    : isOneString
      ? 'the lowest string'
      : 'every note on the neck'

  const faint = (key: string, shape: Shape) => (
    <Contour key={key} shape={shape} geometry={geometry} kind="neighbour" onSelect={onSelectShape && (() => onSelectShape(shape))} />
  )

  return (
    <NeckFrame
      geometry={geometry}
      stringNames={stringNames}
      label={`${title}, ${place}`}
      description={describeShape(view)}
      centre={centre}
      behind={
        <>
          {alongside && faint('next', alongside)}
          {onSelectShape && previous && faint('previous', previous)}
          {onSelectShape && next && faint('next', next)}
          {onSelectShape && repeats.map((s) => faint(`repeat-${s.octave}`, s))}
          {current && <Contour key="current" shape={current} geometry={geometry} kind="current" />}
        </>
      }
    >
        <g className="notes">
          {notes.map((note) => (
            <NoteMarker
              key={placeOf(note)}
              note={note}
              stringNumber={stringNames.length - note.string}
              x={fretX(note.fret)}
              y={stringY(note.string)}
              inShape={marked(note)}
              labels={labels}
              sounding={
                sounding !== null &&
                (sounding.place ? sounding.place === placeOf(note) : sounding.pitches.includes(note.midi) && marked(note))
              }
              tabStop={note === tabStop}
              onPlay={() => onPlayNote(note.midi, placeOf(note))}
              onFocus={() => setFocused(placeOf(note))}
              onKeyDown={onNoteKey(note)}
            />
          ))}
        </g>
    </NeckFrame>
  )
}
