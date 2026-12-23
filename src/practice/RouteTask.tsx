import { useState } from 'react'
import type { ModeProps } from '../App'
import { placeOf } from '../neck/NoteMarker'
import type { Rating } from '../state/progress'
import { findScale, scaleTitle } from '../theory/scales'
import type { Tuning } from '../theory/tunings'
import { PlayAlong } from './PlayAlong'
import { Rate } from './Rate'
import type { RouteTask as Task } from './tasks'

interface Props extends ModeProps {
  task: Task
  tuning: Tuning
  onRate: (rating: Rating, bpm: number) => void
}

const shapeText = (shape: Task['from']) => (shape.letter ? `the ${shape.letter} shape` : `shape ${shape.number}`)

/** Climbs out of one shape and into the next, over and over, until the join disappears. */
export function RouteTask({ task, tuning, preferences, prefer, onRate }: Props) {
  const { view, from, to, notes } = task
  const [bpm, setBpm] = useState(task.bpm)
  const onRoute = new Set(notes.map(placeOf))
  const scale = scaleTitle(view.rootName, findScale(task.id.split('/')[0]!)!)

  return (
    <>
      <h1 className="lesson-title">Cross over</h1>
      <p className="lesson-text">
        {scale}. Start in {shapeText(from)} and slide into {shapeText(to)} on the way up, then come back the same way. Listen once, then
        play along.
      </p>
      <PlayAlong
        view={view}
        title={`${scale}, crossing shapes`}
        tuning={tuning}
        labels="degrees"
        pitches={notes.map((n) => n.midi)}
        isMarked={(note) => onRoute.has(placeOf(note))}
        alongside={to}
        action="Play the route"
        bpm={bpm}
        onBpm={setBpm}
        preferences={preferences}
        prefer={prefer}
      />
      <Rate
        question="Once you can play it along with the app, how was it?"
        names={{ lost: 'Lost the thread', close: 'Got through it', ideas: 'Felt smooth' }}
        onRate={(rating) => onRate(rating, bpm)}
      />
    </>
  )
}
