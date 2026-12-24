import type { KeyboardEvent } from 'react'
import type { NeckNote } from '../state/explorer'
import { NOTE_RADIUS } from './geometry'

export type LabelMode = 'names' | 'degrees' | 'roots'

/** Identifies a note by where it is, since the same pitch appears in several places. */
export const placeOf = (note: Pick<NeckNote, 'string' | 'fret'>): string => `${note.string}-${note.fret}`

interface Props {
  note: NeckNote
  /** As players count them, from the thinnest. */
  stringNumber: number
  x: number
  y: number
  inShape: boolean
  labels: LabelMode
  sounding: boolean
  tabStop: boolean
  onPlay: () => void
  onFocus: () => void
  onKeyDown: (e: KeyboardEvent) => void
}

export function NoteMarker({ note, stringNumber, x, y, inShape, labels, sounding, tabStop, onPlay, onFocus, onKeyDown }: Props) {
  const label = labels === 'degrees' ? note.degree : labels === 'names' || note.isRoot ? note.name : null
  const kind = inShape ? (note.isRoot ? 'note note-root' : 'note') : 'note-outside'
  const where = note.fret === 0 ? 'open' : `fret ${note.fret}`

  return (
    <g
      id={`note-${placeOf(note)}`}
      className={sounding ? `${kind} sounding` : kind}
      role="button"
      tabIndex={tabStop ? 0 : -1}
      aria-label={`${note.name}, ${note.isRoot ? 'root' : `degree ${note.degree}`}, string ${stringNumber}, ${where}`}
      onClick={onPlay}
      onFocus={onFocus}
      onKeyDown={onKeyDown}
    >
      {/* Easier to hit than the mark itself, but small enough to leave room to click the shape behind it. */}
      <circle className="note-target" cx={x} cy={y} r={inShape ? 18 : 11} />
      {inShape ? (
        <>
          {note.isRoot && <circle className="note-ring" cx={x} cy={y} r={NOTE_RADIUS + 2.75} />}
          <circle className="note-body" cx={x} cy={y} r={NOTE_RADIUS} />
          {label && (
            <text x={x} y={y} textAnchor="middle" dominantBaseline="central">
              {label}
            </text>
          )}
        </>
      ) : (
        <circle className="dot" cx={x} cy={y} r={3.5} />
      )}
    </g>
  )
}
