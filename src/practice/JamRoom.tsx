import { useMemo, useState } from 'react'
import { Picker } from '../controls/Picker'
import { ShapeStepper } from '../controls/ShapeStepper'
import { DEFAULT_SELECTION, explore } from '../state/explorer'
import { formatNote, mod } from '../theory/notes'
import { findScale, rootNames, SCALES, scaleTitle } from '../theory/scales'
import { type Shape, systemsFor } from '../theory/shapes'
import { Jam } from './Jam'
import type { Prompt } from './prompts'
import { earnedSince, totalExp } from './rewards'
import { type PracticeProps, Summary } from './Session'
import { choosePrompt } from './tasks'

const SCALE_OPTIONS = SCALES.map((s) => ({ value: s.id as string, name: s.name }))
const START_BPM = 80

/** Open-ended playing: any key, scale and shape, with a prompt only if it's asked for. */
export function JamRoom({ facts, record, tuning, preferences, prefer, onLeave }: PracticeProps) {
  const [place, setPlace] = useState({ root: mod(tuning[0]!, 12), scale: 'minor-pentatonic', shape: 1, octave: 0 })
  const [prompt, setPrompt] = useState<Prompt | null>(null)
  const [started, setStarted] = useState(() => new Date().toISOString())
  const [round, setRound] = useState(0)
  const [isDone, setIsDone] = useState(false)

  const scale = findScale(place.scale)!
  const view = useMemo(
    () => explore({ ...DEFAULT_SELECTION, ...place, scale, tuning, system: systemsFor(scale, tuning)[0]! }),
    [place, scale, tuning],
  )
  const goTo = ({ number, octave }: Shape) => setPlace((p) => ({ ...p, shape: number, octave }))
  const keys = Array.from({ length: 12 }, (_, pitch) => ({ value: pitch, name: formatNote(rootNames(pitch, scale)[0]!) }))

  if (isDone) {
    return (
      <Summary
        name="Jam room"
        earned={earnedSince(facts, started)}
        total={totalExp(facts)}
        onLeave={onLeave}
        onAgain={() => {
          setStarted(new Date().toISOString())
          setRound((r) => r + 1)
          setIsDone(false)
        }}
      />
    )
  }

  return (
    <article className="lesson">
      <div className="lesson-top">
        <button type="button" className="quiet" onClick={onLeave}>
          ← Practice
        </button>
      </div>
      <h1 className="title">
        <Picker label="Key" options={keys} value={place.root} onChange={(root) => setPlace((p) => ({ ...p, root, octave: 0 }))} />{' '}
        <Picker label="Scale" options={SCALE_OPTIONS} value={place.scale} onChange={(id) => setPlace((p) => ({ ...p, scale: id }))} />
      </h1>
      <Jam
        key={round}
        title={scaleTitle(view.rootName, scale)}
        view={view}
        tuning={tuning}
        labels={preferences.labels}
        startBpm={START_BPM}
        preferences={preferences}
        prefer={prefer}
        onSelectShape={goTo}
        onRate={(rating, seconds) => {
          record({ type: 'jam', id: prompt?.id ?? 'free', rating, seconds })
          setIsDone(true)
        }}
      >
        <div className="row">
          <ShapeStepper view={view} leftHanded={preferences.leftHanded} onSelect={goTo} />
        </div>
        <div className="prompt" aria-live="polite">
          {prompt && (
            <p>
              <strong>{prompt.title}.</strong> {prompt.text}
            </p>
          )}
          <button type="button" className="option" onClick={() => setPrompt(choosePrompt(facts, Math.random, prompt?.id))}>
            {prompt ? 'Another idea' : 'Give me an idea'}
          </button>
        </div>
      </Jam>
    </article>
  )
}
