import { type FormEvent, useEffect, useRef, useState } from 'react'
import { TUNING_NAME_LENGTH } from '../state/storage'
import { openStringNames, stringRange, type Tuning } from '../theory/tunings'
import './tuning-editor.css'

interface Props {
  tuning: Tuning
  /** Name of the matching preset or saved tuning, if there is one. */
  name: string | null
  isSaved: boolean
  onChange: (tuning: Tuning) => void
  onSave: (name: string) => void
  onDelete: () => void
  onDone: () => void
}

/** Retunes one string at a time. The neck follows live, so it sits beside the neck rather than over it. */
export function TuningEditor({ tuning, name, isSaved, onChange, onSave, onDelete, onDone }: Props) {
  const first = useRef<HTMLButtonElement>(null)
  const [draft, setDraft] = useState('')
  const notes = openStringNames(tuning)

  useEffect(() => first.current?.focus(), [])

  const move = (string: number, by: number) => onChange(tuning.map((pitch, s) => (s === string ? pitch + by : pitch)))
  const submit = (e: FormEvent) => {
    e.preventDefault()
    onSave(draft.trim() || notes.join(' '))
    setDraft('')
  }

  return (
    <section className="tuning-editor" aria-label="Adjust strings" onKeyDown={(e) => e.key === 'Escape' && onDone()}>
      <div className="tuning-strings">
        {tuning.map((pitch, s) => {
          const { low, high } = stringRange(s)
          return (
            <div key={s} className="tuning-string" role="group" aria-label={`String ${6 - s}`}>
              <button
                ref={s === 0 ? first : undefined}
                type="button"
                className="round"
                aria-label={`Lower string ${6 - s}`}
                disabled={pitch <= low}
                onClick={() => move(s, -1)}
              >
                −
              </button>
              <span className="tuning-note" aria-live="polite">
                {notes[s]}
                <small>{Math.floor(pitch / 12) - 1}</small>
              </span>
              <button
                type="button"
                className="round"
                aria-label={`Raise string ${6 - s}`}
                disabled={pitch >= high}
                onClick={() => move(s, 1)}
              >
                +
              </button>
            </div>
          )
        })}
      </div>

      <div className="tuning-actions">
        {name === null ? (
          <form onSubmit={submit}>
            <input
              className="field"
              aria-label="Tuning name"
              placeholder="Name this tuning"
              maxLength={TUNING_NAME_LENGTH}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
            <button type="submit" className="quiet">
              Save
            </button>
          </form>
        ) : (
          <>
            <span className="note-line">{name}</span>
            {isSaved && (
              <button type="button" className="quiet" onClick={onDelete}>
                Delete
              </button>
            )}
          </>
        )}
        <button type="button" className="quiet strong" onClick={onDone}>
          Done
        </button>
      </div>
    </section>
  )
}
