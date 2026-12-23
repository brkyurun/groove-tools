import { useState } from 'react'
import type { Volume } from '../audio/player'
import { BPM_RANGE, type Timing } from '../audio/scheduler'
import { Picker } from './Picker'
import { Popover } from './Popover'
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

const VOLUMES: { id: keyof Volume; name: string }[] = [
  { id: 'notes', name: 'Notes' },
  { id: 'click', name: 'Click' },
]

export function Transport({ timing, isPlaying, onToggle, onChange, volume, onVolumeChange }: Props) {
  return (
    <div className="transport" role="group" aria-label="Playback">
      <button type="button" className="play" onClick={onToggle}>
        <svg viewBox="0 0 12 12" aria-hidden="true">
          {isPlaying ? <rect x="2" y="2" width="8" height="8" rx="1.5" /> : <path d="M3 1.6v8.8L10.4 6z" />}
        </svg>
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
      <Popover label="Volume">
        {VOLUMES.map(({ id, name }) => (
          <label key={id} className="volume">
            <span>{name}</span>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={volume[id]}
              onChange={(e) => onVolumeChange({ [id]: Number(e.target.value) })}
            />
            <output>{volume[id]}</output>
          </label>
        ))}
      </Popover>
    </div>
  )
}

function Tempo({ bpm, onChange }: { bpm: number; onChange: (bpm: number) => void }) {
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
          onFocus={(e) => e.target.select()}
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
