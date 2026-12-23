import { useEffect, useState } from 'react'
import type { ModeProps } from '../App'
import { Header } from '../controls/Header'
import { scaleOfLesson } from '../learn/course'
import { GuitarChoice } from '../learn/GuitarChoice'
import { useProgress } from '../state/progress'
import { type Activity, goTo } from '../state/route'
import { JamRoom } from './JamRoom'
import { PracticeHome } from './PracticeHome'
import { Session } from './Session'
import { buildSession, chooseRecalls, knownScales, recallSteps, routeTask, type SessionStep } from './tasks'
import '../learn/learn.css'
import './practice.css'

interface Props extends ModeProps {
  activity: Activity | null
}

const RECALLS = 5

const TITLES: Record<Activity, string> = { session: "Today's session", recall: 'Recall', connect: 'Connect shapes', jam: 'Jam room' }

export function PracticeMode({ preferences, prefer, activity }: Props) {
  const progress = useProgress()
  const [choosing, setChoosing] = useState(false)
  /** Goes up to start the same activity again with fresh tasks. */
  const [round, setRound] = useState(0)
  const tuning = preferences.lessonTuning

  useEffect(() => {
    document.title = `${activity ? TITLES[activity] : 'Practice'} | Groove Tools`
  }, [activity])

  const build = (): SessionStep[] => {
    const { facts } = progress
    const scales = knownScales(facts, scaleOfLesson)
    const now = new Date()
    if (activity === 'recall') {
      return recallSteps(chooseRecalls(facts, scales, now, RECALLS), facts, tuning!, Math.random)
    }
    if (activity === 'connect') {
      const scale = scales[Math.floor(Math.random() * scales.length)]!
      return [{ kind: 'route', task: routeTask(facts, scale, tuning!, Math.random) }]
    }
    return buildSession(facts, scales, tuning!, now, Math.random)
  }

  const shared = { tuning: tuning!, preferences, prefer, ...progress }
  const home = () => goTo({ mode: 'practice', activity: null })

  return (
    <>
      <Header mode="practice" preferences={preferences} prefer={prefer} />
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
        ) : activity === 'jam' ? (
          <JamRoom {...shared} onLeave={home} />
        ) : activity ? (
          <Session
            key={`${activity} ${round}`}
            {...shared}
            name={TITLES[activity]}
            build={build}
            onAgain={() => setRound((r) => r + 1)}
            onLeave={home}
          />
        ) : (
          <PracticeHome {...shared} onChangeGuitar={() => setChoosing(true)} />
        )}
      </main>
    </>
  )
}
