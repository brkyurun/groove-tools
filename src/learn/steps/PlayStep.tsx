import { useState } from 'react'
import { PlayAlong } from '../../practice/PlayAlong'
import { placeOf } from '../../neck/NoteMarker'
import type { Step } from '../types'
import { fillNames } from '../view'
import type { StepProps } from './shared'

type Props = StepProps & { step: Extract<Step, { kind: 'play' }> }

export function PlayStep({ step, lesson, view, crossing, ...rest }: Props) {
  const [bpm, setBpm] = useState(step.bpm)
  const onRoute = crossing && new Set(crossing.route.map(placeOf))
  return (
    <>
      <p className="lesson-text">{fillNames(step.text, view)}</p>
      <PlayAlong
        {...rest}
        view={view}
        title={lesson.title}
        labels={lesson.labels}
        pitches={crossing ? crossing.route.map((n) => n.midi) : view.pitches}
        isMarked={onRoute ? (note) => onRoute.has(placeOf(note)) : undefined}
        alongside={crossing?.to}
        action="Play along"
        bpm={bpm}
        onBpm={setBpm}
      />
    </>
  )
}
