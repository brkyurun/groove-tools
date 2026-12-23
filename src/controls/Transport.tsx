import { useState } from 'react'
import type { Volume } from '../audio/player'
import { BPM_RANGE, type Timing } from '../audio/scheduler'
import { Picker } from './Picker'
import { VolumePanel } from './VolumePanel'
import './transport.css'

const NOTE_VALUES = [1, 2, 3, 4].map((value) => ({ value, name: `${value} per beat` }))
export const BPM_STEP = 5

export const clampBpm = (bpm: number): number => Math.min(BPM_RANGE.high, Math.max(BPM_RANGE.low, Math.round(bpm)))

interface Props {
  timing: Timing
  isPlaying: boolean
  onToggle: () => void
  onChange: (part: Partial<Timing>) => void
  volume: Volume
  onVolumeChange: (part: Partial<Volume>) => void
}

export function Transport({ timing, isPlaying, onToggle, onChange, volume, onVolumeChange }: Props) {
  return (
    <div className="transport" role="group" aria-label="Playback">
      <button type="button" className="play" onClick={onToggle}>
        <PlayIcon isPlaying={isPlaying} />
        {isPlaying ? 'Stop' : 'Play'}
      </button>
      <button type="button" className="quiet" aria-pressed={timing.loop} onClick={() => onChange({ loop: !timing.loop })}>
        Loop
      </button>
      <button type="button" className="quiet" aria-pressed={timing.click} onClick={() => onChange({ click: !timing.click })}>
        Click
      </button>
      <Tempo bpm={timing.bpm} onChange={(bpm) => onChange({ bpm })} />
      <Picker
        label="Notes"
        options={NOTE_VALUES}
        value={timing.notesPerBeat}
        onChange={(notesPerBeat) => onChange({ notesPerBeat })}
        align="end"
      />
      <VolumePanel volume={volume} channels={['notes', 'click']} onChange={onVolumeChange} />
    </div>
  )
}

export const PlayIcon = ({ isPlaying }: { isPlaying: boolean }) => (
  <svg viewBox="0 0 12 12" aria-hidden="true">
    {isPlaying ? <rect x="2" y="2" width="8" height="8" rx="1.5" /> : <path d="M3 1.6v8.8L10.4 6z" />}
  </svg>
)

/** Keeps the button as wide as `action` while it says Stop, so nothing around it moves when it's pressed. */
export const PlayLabel = ({ isPlaying, action, idle = action }: { isPlaying: boolean; action: string; idle?: string }) => (
  <>
    <PlayIcon isPlaying={isPlaying} />
    <span className="play-label" data-widest={action}>
      {isPlaying ? 'Stop' : idle}
    </span>
  </>
)

export function Tempo({ bpm, onChange }: { bpm: number; onChange: (bpm: number) => void }) {
  /** What is being typed, which may not be a usable tempo yet. */
  const [draft, setDraft] = useState<string | null>(null)

  const commit = () => {
    const typed = Number(draft)
    if (draft && Number.isFinite(typed)) onChange(clampBpm(typed))
    setDraft(null)
  }
  const step = (by: number) => {
    setDraft(null)
    onChange(clampBpm(bpm + by))
  }

  return (
    <div className="tempo">
      <button type="button" className="round" aria-label="Slower" disabled={bpm <= BPM_RANGE.low} onClick={() => step(-BPM_STEP)}>
        −
      </button>
      <label>
        <input
          type="text"
          inputMode="numeric"
          aria-label="Tempo in beats per minute"
          value={draft ?? bpm}
          // On click, not focus: letting go of the mouse would undo the selection.
          onClick={(e) => e.currentTarget.select()}
          onChange={(e) => setDraft(e.target.value.replace(/\D/g, '').slice(0, 3))}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commit()
            else if (e.key === 'Escape') setDraft(null)
            else if (e.key === 'ArrowUp') step(1)
            else if (e.key === 'ArrowDown') step(-1)
            else return
            e.preventDefault()
          }}
        />
        bpm
      </label>
      <button type="button" className="round" aria-label="Faster" disabled={bpm >= BPM_RANGE.high} onClick={() => step(BPM_STEP)}>
        +
      </button>
    </div>
  )
}
