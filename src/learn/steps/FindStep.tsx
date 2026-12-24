import { useMemo } from 'react'
import { usePlucks } from '../../audio/usePlayer'
import { FindNeck, spotId } from '../../neck/FindNeck'
import { aboutMissed, useFinding } from '../../neck/useFinding'
import { openStringNames } from '../../theory/tunings'
import type { Step } from '../types'
import { fillNames, findStrings, findTargets } from '../view'
import { NoSound, type StepProps } from './shared'

type Props = StepProps & { step: Extract<Step, { kind: 'find' }> }

export function FindStep({ step, view, tuning, preferences }: Props) {
  const from = step.from ?? 0
  const strings = findStrings(step, view)
  const targets = useMemo(() => findTargets(step, view), [step, view])
  // Starts at the nut: open strings can be answers, and are easy to miss off-screen.
  const { found, missed, lookAt, left, tap, showOne } = useFinding(targets, from)
  const sound = usePlucks(preferences.volume)

  const message = left === 0 ? 'All found.' : missed ? aboutMissed(missed, view.notes) : `${left} to go`

  return (
    <>
      <p className="lesson-text">{fillNames(step.text, view)}</p>
      <FindNeck
        title={fillNames(step.title, view)}
        stringNames={openStringNames(tuning)}
        leftHanded={preferences.leftHanded}
        region={{ strings, from, to: step.upTo }}
        isTinted={strings[1] - strings[0] < 3}
        shown={found}
        labels="names"
        missed={missed && spotId(missed)}
        lookAt={lookAt}
        onTap={(spot) => {
          sound.pluck(tuning[spot.string]! + spot.fret, spotId(spot))
          tap(spot)
        }}
      />
      <div className="lesson-controls">
        <p className={left === 0 ? 'find-message find-done' : 'find-message'} aria-live="polite">
          {message}
        </p>
        {left > 0 && (
          <button type="button" className="quiet" onClick={showOne}>
            Show me one
          </button>
        )}
      </div>
      <NoSound failed={sound.failed} />
    </>
  )
}
