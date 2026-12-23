import { Jam } from '../../practice/Jam'
import type { Rating } from '../../state/progress'
import type { Step } from '../types'
import { fillNames } from '../view'
import { inEitherShape, type StepProps } from './shared'

type Props = StepProps & {
  step: Extract<Step, { kind: 'jam' }>
  onRate: (rating: Rating) => void
}

export function JamStep({ step, lesson, view, crossing, onRate, ...rest }: Props) {
  return (
    <>
      <p className="lesson-text">{fillNames(step.text, view)}</p>
      <Jam {...rest} title={lesson.title} view={view} labels={lesson.labels} startBpm={step.bpm} isMarked={inEitherShape(view, crossing)} alongside={crossing?.to} onRate={onRate} />
    </>
  )
}
