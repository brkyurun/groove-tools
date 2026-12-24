import type { ModeProps } from '../App'
import { usePlayer } from '../audio/usePlayer'
import { PlayLabel } from '../controls/Transport'
import { NoSound, SoundControls } from '../learn/steps/shared'
import { Neck } from '../neck/Neck'
import type { LabelMode } from '../neck/NoteMarker'
import type { Explorer, NeckNote } from '../state/explorer'
import type { Shape } from '../theory/shapes'
import { openStringNames, type Tuning } from '../theory/tunings'

interface Props extends ModeProps {
  view: Explorer
  title: string
  tuning: Tuning
  labels: LabelMode
  /** Played up and back down, over and over. Lowest first. */
  pitches: readonly number[]
  /** Which notes are drawn in full, if it isn't simply the shape. */
  isMarked?: (note: NeckNote) => boolean
  /** Drawn faintly beside the shape. */
  alongside?: Shape
  /** What the play button says. */
  action: string
  /** Notes to each click. */
  perClick?: number
  bpm: number
  onBpm: (bpm: number) => void
}

/** Loops notes over the metronome, for playing along with. */
export function PlayAlong({ view, title, tuning, labels, pitches, isMarked, alongside, action, perClick = 2, bpm, onBpm, preferences, prefer }: Props) {
  const player = usePlayer(pitches, { bpm, notesPerBeat: perClick, loop: true, click: true }, preferences.volume)

  return (
    <>
      <Neck
        view={view}
        title={title}
        stringNames={openStringNames(tuning)}
        labels={labels}
        leftHanded={preferences.leftHanded}
        sounding={player.sounding}
        isMarked={isMarked}
        alongside={alongside}
        onPlayNote={player.pluck}
      />
      <div className="lesson-controls">
        <button type="button" className="play" onClick={player.toggle}>
          <PlayLabel isPlaying={player.isPlaying} action={action} />
        </button>
        <SoundControls bpm={bpm} onBpm={onBpm} channels={['notes', 'click']} preferences={preferences} prefer={prefer} />
      </div>
      <NoSound failed={player.failed} />
    </>
  )
}
