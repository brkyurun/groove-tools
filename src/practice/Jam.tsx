import { type ReactNode, useEffect, useState } from 'react'
import type { ModeProps } from '../App'
import { useMetronome } from '../audio/usePlayer'
import { PlayLabel } from '../controls/Transport'
import { NoSound, SoundControls } from '../learn/steps/shared'
import { Neck } from '../neck/Neck'
import type { LabelMode } from '../neck/NoteMarker'
import type { Explorer, NeckNote } from '../state/explorer'
import type { Rating } from '../state/progress'
import type { Shape } from '../theory/shapes'
import { openStringNames, type Tuning } from '../theory/tunings'
import { Rate } from './Rate'

interface Props extends ModeProps {
  title: string
  view: Explorer
  tuning: Tuning
  labels: LabelMode
  startBpm: number
  /** Which notes are drawn in full, if it isn't simply the shape. */
  isMarked?: (note: NeckNote) => boolean
  /** Drawn faintly beside the shape. */
  alongside?: Shape
  onSelectShape?: (shape: Shape) => void
  /** Sits between the neck and the controls. */
  children?: ReactNode
  onRate: (rating: Rating, seconds: number) => void
}

/** Long enough to run out of habits and start finding something new. */
const GOAL_SECONDS = 120

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

/** A shape, a metronome, and room to play. */
export function Jam({ title, view, tuning, labels, startBpm, isMarked, alongside, onSelectShape, children, onRate, preferences, prefer }: Props) {
  const [bpm, setBpm] = useState(startBpm)
  const [seconds, setSeconds] = useState(0)
  const { isPlaying, toggle, sounding, pluck, failed } = useMetronome(bpm, preferences.volume)

  useEffect(() => {
    if (!isPlaying) return
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => clearInterval(timer)
  }, [isPlaying])

  return (
    <>
      <Neck
        view={view}
        title={title}
        stringNames={openStringNames(tuning)}
        labels={labels}
        leftHanded={preferences.leftHanded}
        sounding={sounding}
        isMarked={isMarked}
        alongside={alongside}
        onSelectShape={onSelectShape}
        onPlayNote={pluck}
      />
      {children}
      <div className="lesson-controls">
        <button type="button" className="play" onClick={toggle}>
          <PlayLabel isPlaying={isPlaying} action="Start the metronome" idle={seconds > 0 ? 'Play on' : undefined} />
        </button>
        <SoundControls bpm={bpm} onBpm={setBpm} channels={['click']} preferences={preferences} prefer={prefer} />
        <p className="note-line">
          {clock(seconds)} played
          {seconds >= GOAL_SECONDS && '. Carry on as long as you like.'}
        </p>
      </div>
      <NoSound failed={failed} />
      <Rate
        question="Play along for about two minutes. How did it go?"
        names={{ lost: 'I got lost', close: 'Getting there', ideas: 'I found new ideas' }}
        onRate={(rating) => onRate(rating, seconds)}
      />
    </>
  )
}
