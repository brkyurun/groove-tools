import { useCallback, useEffect, useRef, useState } from 'react'
import type { ModeProps } from '../App'
import type { Fact, Happening, Result } from '../state/progress'
import { findScale, scaleTitle } from '../theory/scales'
import type { Tuning } from '../theory/tunings'
import { dayOf } from './days'
import { Jam } from './Jam'
import { RecallTask } from './RecallTask'
import { earnedSince, levelFor, totalExp } from './rewards'
import { RouteTask } from './RouteTask'
import { standing } from './schedule'
import type { SessionStep } from './tasks'

export interface PracticeProps extends ModeProps {
  facts: readonly Fact[]
  record: (happening: Happening) => void
  tuning: Tuning
  onLeave: () => void
}

interface Props extends PracticeProps {
  name: string
  /** Called once, so tasks don't change while they're being done. */
  build: () => SessionStep[]
  onAgain: () => void
}

const JAM_BPM = 80

const PRAISE: Record<Result, string> = { good: 'No mistakes.', close: 'Nearly.', missed: 'All found, with some help.' }

const inDays = (days: number) => (days <= 1 ? 'tomorrow' : `in ${days} days`)

/** Leads through a list of tasks, one at a time, and sums up at the end. */
export function Session({ name, build, facts, record, tuning, preferences, prefer, onAgain, onLeave }: Props) {
  const [steps] = useState(build)
  const [index, setIndex] = useState(0)
  const [started] = useState(() => new Date().toISOString())
  const top = useRef<HTMLDivElement>(null)
  const step = steps[index]

  // Each task replaces the last one, so bring readers and keyboards back to the top.
  const shownIndex = useRef(index)
  useEffect(() => {
    if (shownIndex.current !== index) top.current?.focus()
    shownIndex.current = index
  }, [index])

  const next = () => {
    setIndex((i) => i + 1)
    window.scrollTo(0, 0)
  }

  const itemId = step?.kind === 'recall' ? step.task.item.id : ''
  const latest = useRef({ facts, record })
  latest.current = { facts, record }
  const onResult = useCallback(
    (result: Result) => {
      const happening = { type: 'recall', id: itemId, result } as const
      const now = new Date()
      const { due } = standing([...latest.current.facts, { ...happening, at: now.toISOString() }], itemId)
      latest.current.record(happening)
      return `${PRAISE[result]} This comes back ${inDays(due! - dayOf(now))}.`
    },
    [itemId],
  )

  const shared = { tuning, preferences, prefer }

  return (
    <article className="lesson">
      <div className="lesson-top" ref={top} tabIndex={-1}>
        <button type="button" className="quiet" onClick={onLeave}>
          ← Practice
        </button>
        {steps.length > 1 && step && (
          <ol className="lesson-steps" aria-label={`${name}, ${index + 1} of ${steps.length}`}>
            {steps.map((_, i) => (
              <li key={i} className={i <= index ? 'reached' : undefined} aria-current={i === index ? 'step' : undefined}>
                <span className="step-mark" />
              </li>
            ))}
          </ol>
        )}
      </div>

      {!step && <Summary name={name} earned={earnedSince(facts, started)} total={totalExp(facts)} onAgain={onAgain} onLeave={onLeave} />}
      {step?.kind === 'recall' && <RecallTask key={index} {...shared} task={step.task} onResult={onResult} onNext={next} />}
      {step?.kind === 'route' && (
        <RouteTask
          key={index}
          {...shared}
          task={step.task}
          onRate={(rating, bpm) => {
            record({ type: 'route', id: step.task.id, rating, bpm })
            next()
          }}
        />
      )}
      {step?.kind === 'jam' && (
        <div key={index}>
          <h1 className="lesson-title">{step.prompt.title}</h1>
          <p className="lesson-text">
            {scaleTitle(step.view.rootName, findScale(step.scale)!)}. {step.prompt.text}
          </p>
          <Jam
            {...shared}
            title={step.prompt.title}
            view={step.view}
            labels="degrees"
            startBpm={JAM_BPM}
            alongside={step.alongside}
            onRate={(rating, seconds) => {
              record({ type: 'jam', id: step.prompt.id, rating, seconds })
              next()
            }}
          />
        </div>
      )}
      {step && step.kind !== 'recall' && (
        <div className="lesson-actions">
          <button type="button" className="quiet" onClick={next}>
            Skip
          </button>
        </div>
      )}
    </article>
  )
}

interface SummaryProps {
  name: string
  earned: number
  total: number
  onAgain: () => void
  onLeave: () => void
}

export function Summary({ name, earned, total, onAgain, onLeave }: SummaryProps) {
  const now = levelFor(total)
  const hasLevelledUp = levelFor(total - earned).level < now.level
  return (
    <section aria-live="polite">
      <h1 className="lesson-title">{hasLevelledUp ? `Level ${now.level}` : `${name}: done`}</h1>
      <p className="lesson-text">
        {earned > 0 ? `You earned ${earned} EXP. ` : ''}
        {now.needed - now.into} more to level {now.level + 1}.
      </p>
      <div className="lesson-actions">
        <button type="button" className="play" onClick={onLeave}>
          Back to Practice
        </button>
        <button type="button" className="quiet" onClick={onAgain}>
          Do another
        </button>
      </div>
    </section>
  )
}
