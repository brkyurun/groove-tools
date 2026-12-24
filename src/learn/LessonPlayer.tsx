import { useEffect, useMemo, useRef, useState } from 'react'
import { AccountHint } from '../account/AccountHint'
import type { ModeProps } from '../App'
import { earnedSince } from '../practice/rewards'
import type { Fact, Rating } from '../state/progress'
import { goTo } from '../state/route'
import type { Tuning } from '../theory/tunings'
import { chapterOf, lessonAfter } from './course'
import { CheckStep } from './steps/CheckStep'
import { FindStep } from './steps/FindStep'
import { HearStep } from './steps/HearStep'
import { JamStep } from './steps/JamStep'
import { PlayStep } from './steps/PlayStep'
import { WhyStep } from './steps/WhyStep'
import type { Lesson } from './types'
import { fillNames, lessonCrossing, lessonView } from './view'

interface Props extends ModeProps {
  lesson: Lesson
  step: number
  tuning: Tuning
  facts: readonly Fact[]
  onFinish: (rating: Rating) => void
}

export function LessonPlayer({ lesson, step: index, tuning, facts, preferences, prefer, onFinish }: Props) {
  const view = useMemo(() => lessonView(lesson, tuning), [lesson, tuning])
  const crossing = useMemo(() => lessonCrossing(lesson, view), [lesson, view])
  const heading = useRef<HTMLHeadingElement>(null)
  const [isFinished, setIsFinished] = useState(false)
  /** The check that has been answered to the end, by step. */
  const [answered, setAnswered] = useState<number | null>(null)
  const [started] = useState(() => new Date().toISOString())
  const chapter = chapterOf(lesson)
  const step = lesson.steps[index]!

  // Moving to a step replaces what's on screen, so start readers and keyboards at its heading.
  const shownIndex = useRef(index)
  useEffect(() => {
    if (shownIndex.current !== index || isFinished) heading.current?.focus()
    shownIndex.current = index
  }, [index, isFinished])

  const show = (next: number) => goTo({ mode: 'learn', lesson: lesson.id, step: next }, { replace: true })
  const toSetlist = () => goTo({ mode: 'learn', lesson: null, step: 0 })

  if (isFinished) {
    const next = lessonAfter(lesson)
    const earned = earnedSince(facts, started)
    return (
      <section className="lesson-finished">
        <h1 className="lesson-title" ref={heading} tabIndex={-1}>
          {lesson.title}: done
        </h1>
        <p className="lesson-text">
          {earned > 0 && `You earned ${earned} EXP. `}
          {next ? `Up next: ${next.title}.` : "That's everything so far. More chapters are being written."}
        </p>
        <div className="lesson-actions">
          {next && (
            <button type="button" className="play" onClick={() => goTo({ mode: 'learn', lesson: next.id, step: 0 })}>
              Next lesson
            </button>
          )}
          <button type="button" className="quiet" onClick={toSetlist}>
            Back to the setlist
          </button>
        </div>
        <AccountHint preferences={preferences} prefer={prefer} />
      </section>
    )
  }

  const shared = { lesson, view, crossing, tuning, preferences, prefer }
  const isAsking = step.kind === 'check' && answered !== index
  const isLast = index === lesson.steps.length - 1

  return (
    <article className="lesson">
      <div className="lesson-top">
        <button type="button" className="quiet" onClick={toSetlist}>
          ← {chapter.title}
        </button>
        <ol className="lesson-steps" aria-label={`Step ${index + 1} of ${lesson.steps.length}`}>
          {lesson.steps.map((s, i) => (
            <li key={i} className={i <= index ? 'reached' : undefined}>
              <button type="button" aria-label={`Step ${i + 1}: ${fillNames(s.title, view)}`} aria-current={i === index ? 'step' : undefined} onClick={() => show(i)} />
            </li>
          ))}
        </ol>
      </div>

      <h1 className="lesson-title" ref={heading} tabIndex={-1}>
        {fillNames(step.title, view)}
      </h1>

      {/* A new step starts fresh, and stops whatever the last one was playing. */}
      {step.kind === 'hear' && <HearStep key={index} step={step} {...shared} />}
      {step.kind === 'why' && <WhyStep key={index} step={step} {...shared} />}
      {step.kind === 'find' && <FindStep key={index} step={step} {...shared} />}
      {step.kind === 'play' && <PlayStep key={index} step={step} {...shared} />}
      {step.kind === 'check' && <CheckStep key={index} step={step} onAnswered={(all) => setAnswered(all ? index : null)} />}
      {step.kind === 'jam' && (
        <JamStep
          key={index}
          step={step}
          {...shared}
          onRate={(rating) => {
            onFinish(rating)
            setIsFinished(true)
          }}
        />
      )}

      <div className="lesson-actions">
        {index > 0 && (
          <button type="button" className="quiet" onClick={() => show(index - 1)}>
            Back
          </button>
        )}
        {!isLast && (
          <button type="button" className={isAsking ? 'quiet' : 'play'} onClick={() => show(index + 1)}>
            {isAsking ? 'Skip the questions' : 'Continue'}
          </button>
        )}
      </div>
    </article>
  )
}
