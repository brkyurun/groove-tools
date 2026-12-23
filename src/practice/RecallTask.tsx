import { useEffect, useRef, useState } from 'react'
import { usePlayer, usePlucks } from '../audio/usePlayer'
import { PlayIcon } from '../controls/Transport'
import type { ModeProps } from '../App'
import { NoSound, SoundControls } from '../learn/steps/shared'
import { FindNeck, spotId } from '../neck/FindNeck'
import { Neck } from '../neck/Neck'
import { aboutMissed, useFinding } from '../neck/useFinding'
import type { Result } from '../state/progress'
import { findScale, scaleTitle } from '../theory/scales'
import { FRET_COUNT } from '../theory/shapes'
import { openStringNames, type Tuning } from '../theory/tunings'
import { grade } from './schedule'
import type { RecallTask as Task } from './tasks'

interface Props extends ModeProps {
  task: Task
  tuning: Tuning
  /** Called once, when everything has been found. */
  onResult: (result: Result) => string
  onNext: () => void
}

const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
const inWords = (count: number) => WORDS[count] ?? String(count)

/** A shape's first appearance is a look and a listen. After that it's hidden. */
export function RecallTask(props: Props) {
  const [isReady, setIsReady] = useState(!props.task.isNewShape)
  return isReady ? <Recall {...props} /> : <Meet {...props} onReady={() => setIsReady(true)} />
}

const nameOf = ({ view, item }: Task) => ({
  scale: scaleTitle(view.rootName, findScale(item.scale)!),
  shape: view.current!.letter ? `${view.current!.letter} shape` : `shape ${item.shape}`,
})

function Meet({ task, tuning, preferences, prefer, onReady }: Props & { onReady: () => void }) {
  const [bpm, setBpm] = useState(80)
  const { view } = task
  const player = usePlayer(view.pitches, { bpm, notesPerBeat: 2, loop: false, click: false }, preferences.volume)
  const { scale, shape } = nameOf(task)

  return (
    <>
      <h1 className="lesson-title">New: {shape}</h1>
      <p className="lesson-text">
        This is {scale}. Look it over and play it a few times on your guitar. When you're ready, the notes will be hidden.
      </p>
      <Neck
        view={view}
        title={scale}
        stringNames={openStringNames(tuning)}
        labels="degrees"
        leftHanded={preferences.leftHanded}
        sounding={player.sounding}
        onPlayNote={player.pluck}
      />
      <div className="lesson-controls">
        <button type="button" className="option" onClick={player.toggle}>
          <PlayIcon isPlaying={player.isPlaying} />
          {player.isPlaying ? 'Stop' : 'Play up and down'}
        </button>
        <SoundControls bpm={bpm} onBpm={setBpm} channels={['notes']} preferences={preferences} prefer={prefer} />
      </div>
      <NoSound failed={player.failed} />
      <div className="lesson-actions">
        <button type="button" className="play" onClick={onReady}>
          Hide the notes
        </button>
      </div>
    </>
  )
}

function Recall({ task, tuning, preferences, onResult, onNext }: Props) {
  const { item, view, targets, given, degree } = task
  const shape = view.current!
  const middle = Math.round((shape.low + shape.high) / 2)
  const { found, missed, lookAt, left, wrong, hints, tap, showOne } = useFinding(targets, middle)
  const sound = usePlucks(preferences.volume)
  const [outcome, setOutcome] = useState<string | null>(null)
  const names = nameOf(task)

  // Done as soon as the last note is found, whether by a tap or a hint. Reported once only.
  const isReported = useRef(false)
  useEffect(() => {
    if (left > 0 || isReported.current) return
    isReported.current = true
    setOutcome(onResult(grade(wrong, hints)))
  }, [left, wrong, hints, onResult])

  const count = inWords(targets.length)
  const asks = {
    roots: { title: 'Find the roots', text: `Tap every root in ${names.shape}. There are ${count}.` },
    degree: { title: `Find every ${degree}`, text: `The roots are shown. Tap each ${degree} in ${names.shape}. There ${targets.length === 1 ? 'is' : 'are'} ${count}.` },
    shape: { title: 'Rebuild the shape', text: `Only the roots of ${names.shape} are shown. Tap the other ${count} notes.` },
  }[item.kind]

  return (
    <>
      <h1 className="lesson-title">{asks.title}</h1>
      <p className="lesson-text">
        {names.scale}. {asks.text}
      </p>
      <FindNeck
        title={`${asks.title}, ${names.scale}`}
        stringNames={openStringNames(tuning)}
        leftHanded={preferences.leftHanded}
        // A fret of slack on either side, so the edges don't give the answer away.
        region={{ strings: [0, tuning.length - 1], from: Math.max(0, shape.low - 1), to: Math.min(FRET_COUNT, shape.high + 1) }}
        shown={new Map([...given.map((n) => [spotId(n), n] as const), ...found])}
        labels="degrees"
        missed={missed && spotId(missed)}
        lookAt={lookAt}
        // Rebuilding a shape is the one time its outline would be cheating.
        outline={item.kind === 'shape' && left > 0 ? undefined : shape}
        onTap={(spot) => {
          sound.pluck(tuning[spot.string]! + spot.fret, spotId(spot))
          if (left > 0 && !given.some((n) => spotId(n) === spotId(spot))) tap(spot)
        }}
      />
      <div className="lesson-controls">
        <p className={left === 0 ? 'find-message find-done' : 'find-message'} aria-live="polite">
          {outcome ?? (missed ? aboutMissed(missed, view.notes, shape) : `${left} to go`)}
        </p>
        {left > 0 && (
          <button type="button" className="quiet" onClick={showOne}>
            Show me one
          </button>
        )}
      </div>
      <NoSound failed={sound.failed} />
      <div className="lesson-actions">
        <button type="button" className={left === 0 ? 'play' : 'quiet'} onClick={onNext}>
          {left === 0 ? 'Continue' : 'Skip'}
        </button>
      </div>
    </>
  )
}
