import { type KeyboardEvent, type ReactNode, useMemo, useState } from 'react'
import type { NeckNote } from '../state/explorer'
import { FRET_COUNT, type Shape } from '../theory/shapes'
import { Contour } from './Contour'
import { CONTOUR_WIDTH, neckGeometry, NOTE_RADIUS } from './geometry'
import { NeckFrame } from './NeckFrame'
import type { LabelMode } from './NoteMarker'

export interface Spot {
  string: number
  fret: number
}

export const spotId = ({ string, fret }: Spot): string => `${string}-${fret}`

/** The part of the neck in play. Fret 0 is the open string, and string 0 the lowest. */
export interface Region {
  /** First and last, both in play. */
  strings: readonly [number, number]
  from: number
  to: number
}

interface Props {
  title: string
  stringNames: string[]
  leftHanded: boolean
  region: Region
  /** Notes to show, by spot: those found, and any given from the start. */
  shown: Map<string, NeckNote>
  labels: LabelMode
  /** The last wrong tap. */
  missed: string | null
  /** The fret to bring into view where the neck has to scroll. */
  lookAt: number
  /** Drawn as an empty area, when knowing where the shape lies is part of the question. */
  outline?: Shape
  /** Tints the region, for when it's too narrow to notice by itself. */
  isTinted?: boolean
  onTap: (spot: Spot) => void
}

/** How far the tint reaches past the outermost notes, as shapes do. */
const TINT = CONTOUR_WIDTH / 2

/** A blank neck to find notes on. Only the region in play can be tapped; the rest is dimmed. */
export function FindNeck({ title, stringNames, leftHanded, region, shown, labels, missed, lookAt, outline, isTinted = false, onTap }: Props) {
  const geometry = useMemo(() => neckGeometry(leftHanded, stringNames.length), [leftHanded, stringNames.length])
  const { fretX, stringY } = geometry
  const [focused, setFocused] = useState(spotId({ string: region.strings[0], fret: region.from }))

  const [firstString, lastString] = region.strings
  const spots: Spot[] = Array.from({ length: lastString - firstString + 1 }, (_, s) =>
    Array.from({ length: region.to - region.from + 1 }, (_, i) => ({ string: firstString + s, fret: region.from + i })),
  ).flat()

  const onKeyDown = (spot: Spot) => (e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return
    if (e.key === 'Enter' || e.key === ' ') onTap(spot)
    else if (e.key.startsWith('Arrow')) {
      const along = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
      const next = {
        string: spot.string + (e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0),
        fret: spot.fret + (leftHanded ? -along : along),
      }
      document.getElementById(`spot-${spotId(next)}`)?.focus()
    } else return
    e.preventDefault()
  }

  return (
    <NeckFrame
      geometry={geometry}
      stringNames={stringNames}
      label={title}
      centre={fretX(lookAt)}
      behind={
        <>
          {outline && <Contour shape={outline} geometry={geometry} kind="current" />}
          {isTinted && (
            <rect
              className="in-play"
              x={Math.min(fretX(region.from), fretX(region.to)) - TINT}
              width={Math.abs(fretX(region.to) - fretX(region.from)) + 2 * TINT}
              y={stringY(lastString) - TINT}
              height={stringY(firstString) - stringY(lastString) + 2 * TINT}
              rx={TINT}
            />
          )}
        </>
      }
    >
      <OutOfPlay region={region} strings={stringNames.length} leftHanded={leftHanded} />
      <g className="notes">
        {spots.map((spot) => {
          const id = spotId(spot)
          const [x, y] = [fretX(spot.fret), stringY(spot.string)]
          const note = shown.get(id)
          const isMissed = missed === id
          const where = `String ${stringNames.length - spot.string}, ${spot.fret === 0 ? 'open' : `fret ${spot.fret}`}`
          let mark: ReactNode = <circle className="spot-ghost" cx={x} cy={y} r={NOTE_RADIUS} />
          if (note) {
            mark = (
              <>
                {note.isRoot && <circle className="note-ring" cx={x} cy={y} r={NOTE_RADIUS + 2.75} />}
                <circle className="note-body" cx={x} cy={y} r={NOTE_RADIUS} />
                <text x={x} y={y} textAnchor="middle" dominantBaseline="central">
                  {labels === 'degrees' ? note.degree : note.name}
                </text>
              </>
            )
          } else if (isMissed) {
            mark = <path className="miss" d={`M${x - 6} ${y - 6}l12 12M${x + 6} ${y - 6}l-12 12`} />
          }
          return (
            <g
              key={id}
              id={`spot-${id}`}
              className={note ? (note.isRoot ? 'note note-root' : 'note') : 'spot'}
              role="button"
              tabIndex={id === focused ? 0 : -1}
              aria-label={`${where}${note ? `, ${note.name}, shown` : isMissed ? ', not this one' : ''}`}
              onClick={() => onTap(spot)}
              onFocus={() => setFocused(id)}
              onKeyDown={onKeyDown(spot)}
            >
              <circle className="note-target" cx={x} cy={y} r={18} />
              {mark}
            </g>
          )
        })}
      </g>
    </NeckFrame>
  )
}

/** Dims the frets on either side of the region, and the strings above and below it. */
function OutOfPlay({ region, strings, leftHanded }: { region: Region; strings: number; leftHanded: boolean }) {
  const { fretX, wireX, stringY, height } = neckGeometry(leftHanded, strings)
  const [first, last] = region.strings
  const shade = (x1: number, x2: number, y: number, h: number) => (
    <rect className="out-of-play" x={Math.min(x1, x2)} width={Math.abs(x2 - x1)} y={y} height={h} />
  )
  const outward = leftHanded ? -1 : 1
  const nut = fretX(0) - 20 * outward
  const start = region.from === 0 ? nut : wireX(region.from - 1)
  const end = wireX(region.to)
  return (
    <>
      {region.from > 0 && shade(nut, start, 0, height)}
      {shade(end, wireX(FRET_COUNT) + 4 * outward, 0, height)}
      {last < strings - 1 && shade(start, end, 0, stringY(last) - 19)}
      {first > 0 && shade(start, end, stringY(first) + 19, stringY(0) - stringY(first))}
    </>
  )
}
