import { useComparison } from '../../audio/usePlayer'
import { PlayIcon } from '../../controls/Transport'
import { Neck } from '../../neck/Neck'
import { openStringNames } from '../../theory/tunings'
import type { Step } from '../types'
import { fillNames, showDegree } from '../view'
import { inEitherShape, NoSound, type StepProps } from './shared'

type Props = StepProps & { step: Extract<Step, { kind: 'why' }> }

export function WhyStep({ step, lesson, view, crossing, tuning, preferences }: Props) {
  const player = useComparison(preferences.volume)
  const isMarked = inEitherShape(view, crossing)
  const shown = step.show?.map(showDegree)

  return (
    <>
      <div className="lesson-text">
        {step.text.map((paragraph) => (
          <p key={paragraph}>{fillNames(paragraph, view)}</p>
        ))}
      </div>
      {step.compare && (
        <div className="options" role="group" aria-label="Compare">
          {step.compare.map(({ name, play }) => (
            <button
              key={name}
              type="button"
              className="option"
              aria-pressed={player.playing === name}
              onClick={() => player.toggle(name, play.map((group) => group.map((semitones) => tuning[0]! + semitones)))}
            >
              <PlayIcon isPlaying={player.playing === name} />
              {name}
            </button>
          ))}
        </div>
      )}
      {step.deeper && (
        <details className="deeper">
          <summary>Dig deeper: {fillNames(step.deeper.title, view)}</summary>
          {step.deeper.text.map((paragraph) => (
            <p key={paragraph}>{fillNames(paragraph, view)}</p>
          ))}
        </details>
      )}
      {shown && (
        <Neck
          view={view}
          title={lesson.title}
          stringNames={openStringNames(tuning)}
          labels={lesson.labels}
          leftHanded={preferences.leftHanded}
          sounding={player.sounding}
          // One or two degrees are worth seeing everywhere. A whole scale is clearer in one shape.
          isMarked={(note) => shown.includes(note.degree) && (shown.length <= 2 ? note.fret <= 12 : isMarked(note))}
          alongside={crossing?.to}
          onPlayNote={player.pluck}
        />
      )}
      <NoSound failed={player.failed} />
    </>
  )
}
