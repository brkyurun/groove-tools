import { useEffect, useRef, useState } from 'react'
import { goTo } from '../../state/route'
import { findLesson } from '../course'
import type { Step } from '../types'

interface Props {
  step: Extract<Step, { kind: 'check' }>
  /** Called with true once every question is answered, and false when starting over. */
  onAnswered: (all: boolean) => void
}

/** One question at a time, each explained straight away. Afterwards it points to the lessons behind anything missed. */
export function CheckStep({ step, onAnswered }: Props) {
  const [answers, setAnswers] = useState<number[]>([])
  const [index, setIndex] = useState(0)
  const heading = useRef<HTMLHeadingElement>(null)
  const { questions } = step

  const show = (next: number) => {
    setIndex(next)
    if (next === 0) setAnswers([])
    onAnswered(next === questions.length)
  }

  // The button that was pressed is gone, so carry on from the new question.
  const shown = useRef(index)
  useEffect(() => {
    if (shown.current !== index) heading.current?.focus()
    shown.current = index
  }, [index])

  const question = questions[index]
  if (!question) {
    const missed = questions.filter((q, i) => answers[i] !== q.right)
    const lessons = [...new Set(missed.map((q) => q.lesson))].map((id) => findLesson(id)!)
    return (
      <section className="check">
        <h2 ref={heading} tabIndex={-1}>
          {questions.length - missed.length} of {questions.length} right
        </h2>
        <p className="lesson-text">
          {missed.length === 0 ? 'All of it stuck. Carry on.' : 'These lessons cover what you missed. Go back to them now, later, or not at all.'}
        </p>
        <div className="options">
          {lessons.map((lesson) => (
            <button key={lesson.id} type="button" className="option" onClick={() => goTo({ mode: 'learn', lesson: lesson.id, step: 0 })}>
              {lesson.title}
            </button>
          ))}
          <button type="button" className="quiet" onClick={() => show(0)}>
            Try again
          </button>
        </div>
      </section>
    )
  }

  const answer = answers[index]
  const isAnswered = answer !== undefined
  const isRight = answer === question.right

  return (
    <section className="check">
      {index === 0 && <p className="lesson-text">{step.text}</p>}
      <p className="note-line">
        Question {index + 1} of {questions.length}
      </p>
      <h2 ref={heading} tabIndex={-1}>
        {question.ask}
      </h2>
      <div className="options answers" role="group" aria-label="Answers">
        {question.options.map((option, i) => {
          const mark = !isAnswered ? '' : i === question.right ? 'right' : i === answer ? 'wrong' : ''
          return (
            <button
              key={option}
              type="button"
              className={`option ${mark && `option-${mark}`}`}
              // Still reachable after answering, so the focus isn't lost.
              aria-disabled={isAnswered}
              onClick={() => !isAnswered && setAnswers([...answers, i])}
            >
              {mark && <span aria-hidden="true">{mark === 'right' ? '✓' : '✗'}</span>}
              {option}
              {mark && <span className="visually-hidden">, {mark === 'right' ? 'the right answer' : 'your answer'}</span>}
            </button>
          )
        })}
      </div>
      <p className="lesson-text check-because" aria-live="polite">
        {isAnswered && `${isRight ? 'Yes.' : 'Not quite.'} ${question.because}`}
      </p>
      {/* Keeps its place before it's needed, so answering doesn't move the page. */}
      <button type="button" className="play" style={{ visibility: isAnswered ? 'visible' : 'hidden' }} onClick={() => show(index + 1)}>
        {index === questions.length - 1 ? 'See how it went' : 'Next question'}
      </button>
    </section>
  )
}
