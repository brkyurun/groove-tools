import { useEffect, useState } from 'react'
import type { ModeProps } from '../App'
import { Header } from '../controls/Header'
import { finishedLessons, useProgress } from '../state/progress'
import { findLesson } from './course'
import { GuitarChoice } from './GuitarChoice'
import { LessonPlayer } from './LessonPlayer'
import { Setlist } from './Setlist'
import './learn.css'

interface Props extends ModeProps {
  lesson: string | null
  step: number
}

export function LearnMode({ preferences, prefer, lesson: lessonId, step }: Props) {
  const { facts, record } = useProgress()
  const [choosing, setChoosing] = useState(false)
  const lesson = findLesson(lessonId)
  const tuning = preferences.lessonTuning

  useEffect(() => {
    document.title = `${lesson?.title ?? 'Learn'} | Groove Tools`
  }, [lesson])

  return (
    <>
      <Header mode="learn" preferences={preferences} prefer={prefer} />
      <main className="learn">
        {!tuning || choosing ? (
          <GuitarChoice
            current={tuning}
            onChoose={(lessonTuning) => {
              prefer({ lessonTuning })
              setChoosing(false)
            }}
            onCancel={tuning ? () => setChoosing(false) : undefined}
          />
        ) : lesson ? (
          <LessonPlayer
            key={lesson.id}
            lesson={lesson}
            step={Math.min(step, lesson.steps.length - 1)}
            tuning={tuning}
            preferences={preferences}
            prefer={prefer}
            facts={facts}
            onFinish={(rating) => record({ type: 'lesson', id: lesson.id, rating })}
          />
        ) : (
          <Setlist finished={finishedLessons(facts)} tuning={tuning} onChangeGuitar={() => setChoosing(true)} />
        )}
      </main>
    </>
  )
}
