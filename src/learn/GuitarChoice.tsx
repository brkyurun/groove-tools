import { useState } from 'react'
import { isEvenlyTuned, TUNING_PRESETS, type Tuning, tuningKey } from '../theory/tunings'

interface Props {
  current: Tuning | null
  onChoose: (tuning: Tuning) => void
  onCancel?: () => void
}

const EVEN = TUNING_PRESETS.filter((t) => isEvenlyTuned(t.strings))

/** Lessons are played on your own guitar, so they need to know how it's tuned. */
export function GuitarChoice({ current, onChoose, onCancel }: Props) {
  const [strings, setStrings] = useState(current?.length ?? 6)
  const choices = EVEN.filter((t) => t.strings.length === strings)

  return (
    <section className="guitar">
      <h1 className="lesson-title">What are you playing?</h1>
      <p className="lesson-text">Every note name and sound will match your guitar.</p>

      <div className="guitar-strings" role="group" aria-label="Number of strings">
        {[6, 7].map((count) => (
          <button key={count} type="button" className="quiet" aria-pressed={count === strings} onClick={() => setStrings(count)}>
            {count} strings
          </button>
        ))}
      </div>

      <ul className="guitar-tunings">
        {choices.map((t) => (
          <li key={t.id}>
            <button
              type="button"
              aria-pressed={current !== null && tuningKey(current) === tuningKey(t.strings)}
              onClick={() => onChoose(t.strings)}
            >
              <span>{t.name.replace('7-string ', '').replace(/^s/, 'S')}</span>
              <span className="picker-detail">{t.notes}</span>
            </button>
          </li>
        ))}
      </ul>

      <p className="note-line">
        In a drop tuning? Bring the lowest string back up for now, so its shapes match what you learn here. Free mode has every tuning.
      </p>
      {onCancel && (
        <button type="button" className="quiet guitar-cancel" onClick={onCancel}>
          Keep my tuning
        </button>
      )}
    </section>
  )
}
