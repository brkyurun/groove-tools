import type { ModeProps } from '../../App'
import type { Volume } from '../../audio/player'
import { clampBpm, Tempo } from '../../controls/Transport'
import { VolumePanel } from '../../controls/VolumePanel'
import { type Explorer, isInShape, type NeckNote } from '../../state/explorer'
import type { Tuning } from '../../theory/tunings'
import type { Lesson } from '../types'
import type { Crossing } from '../view'

export interface StepProps extends ModeProps {
  lesson: Lesson
  view: Explorer
  /** Set when the lesson moves into a second shape. */
  crossing: Crossing | null
  tuning: Tuning
}

interface ControlsProps extends ModeProps {
  bpm: number
  onBpm: (bpm: number) => void
  channels: (keyof Volume)[]
}

export function SoundControls({ bpm, onBpm, channels, preferences, prefer }: ControlsProps) {
  return (
    <>
      <Tempo bpm={bpm} onChange={(next) => onBpm(clampBpm(next))} />
      <VolumePanel
        volume={preferences.volume}
        channels={channels}
        onChange={(part) => prefer({ volume: { ...preferences.volume, ...part } })}
      />
    </>
  )
}

/** Draws the notes of both shapes in full when a lesson uses two. */
export const inEitherShape = (view: Explorer, crossing: Crossing | null) => (note: NeckNote) =>
  isInShape(view.current, note) || (crossing !== null && isInShape(crossing.to, note))

export const NoSound = ({ failed }: { failed: boolean }) => (
  <p className="note-line" role="status">
    {failed && 'This browser did not allow sound. Check its sound settings and try again.'}
  </p>
)
