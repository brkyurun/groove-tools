import { useState } from 'react'
import { usePlayer } from '../../audio/usePlayer'
import { PlayLabel } from '../../controls/Transport'
import { Neck } from '../../neck/Neck'
import { openStringNames } from '../../theory/tunings'
import type { Step } from '../types'
import { fillNames } from '../view'
import { NoSound, SoundControls, type StepProps } from './shared'

type Props = StepProps & { step: Extract<Step, { kind: 'hear' }> }

export function HearStep({ step, lesson, view, tuning, preferences, prefer }: Props) {
  const [bpm, setBpm] = useState(80)
  const player = usePlayer(view.pitches, { bpm, notesPerBeat: 2, loop: false, click: false }, preferences.volume)

  return (
    <>
      <p className="lesson-text">{fillNames(step.text, view)}</p>
      <Neck
        view={view}
        title={lesson.title}
        stringNames={openStringNames(tuning)}
        labels={lesson.labels}
        leftHanded={preferences.leftHanded}
        sounding={player.sounding}
        onPlayNote={player.pluck}
      />
      <div className="lesson-controls">
        <button type="button" className="option" onClick={player.toggle}>
          <PlayLabel isPlaying={player.isPlaying} action="Play up and down" />
        </button>
        <SoundControls bpm={bpm} onBpm={setBpm} channels={['notes']} preferences={preferences} prefer={prefer} />
      </div>
      <NoSound failed={player.failed} />
    </>
  )
}
