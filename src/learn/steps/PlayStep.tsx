import { useState } from 'react'
import { PlayAlong } from '../../practice/PlayAlong'
import { placeOf } from '../../neck/NoteMarker'
import type { Step } from '../types'
import { fillNames } from '../view'
import type { StepProps } from './shared'

type Props = StepProps & { step: Extract<Step, { kind: 'play' }> }

export function PlayStep({ step, lesson, view, crossing, ...rest }: Props) {
  const [bpm, setBpm] = useState(step.bpm)
  const home = view.notes.find((n) => n.string === 0 && n.fret === 0)!
  const played = step.on === 'home' ? [home] : crossing?.route
  const marked = played && new Set(played.map(placeOf))
  return (
    <>
      <p className="lesson-text">{fillNames(step.text, view)}</p>
      <PlayAlong
        {...rest}
        view={view}
        title={lesson.title}
        labels={lesson.labels}
        // A loop needs somewhere to go and come back from, even on one note.
        pitches={step.on === 'home' ? [home.midi, home.midi] : (played?.map((n) => n.midi) ?? view.pitches)}
        isMarked={marked && ((note) => marked.has(placeOf(note)))}
        alongside={crossing?.to}
        action="Play along"
        perClick={step.perClick}
        bpm={bpm}
        onBpm={setBpm}
      />
    </>
  )
}
