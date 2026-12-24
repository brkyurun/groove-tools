import type { ModeProps } from '../App'
import { Picker } from '../controls/Picker'
import type { Fact } from '../state/progress'
import { type Activity, goTo } from '../state/route'
import { findPreset, openStringNames, type Tuning } from '../theory/tunings'
import { dayOf } from './days'
import { levelFor, thisWeek, totalExp } from './rewards'

interface Props extends ModeProps {
  facts: readonly Fact[]
  tuning: Tuning
  onChangeGuitar: () => void
}

const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const GOALS = Array.from({ length: 7 }, (_, i) => ({ value: i + 1, name: i === 0 ? '1 day a week' : `${i + 1} days a week` }))

const OTHERS: { activity: Activity; name: string; about: string }[] = [
  { activity: 'recall', name: 'Recall', about: 'Find roots, notes and whole shapes from memory. No guitar needed.' },
  { activity: 'connect', name: 'Connect shapes', about: 'Learn a way out of one shape and into the next.' },
  { activity: 'jam', name: 'Jam room', about: 'A metronome, any key and scale, and an idea when you want one.' },
]

const open = (activity: Activity) => goTo({ mode: 'practice', activity })

export function PracticeHome({ facts, tuning, preferences, prefer, onChangeGuitar }: Props) {
  const now = new Date()
  const { level, into, needed } = levelFor(totalExp(facts))
  const week = thisWeek(facts, now)
  const goal = preferences.weeklyGoal
  const hasPractisedToday = facts.some((f) => f.type !== 'lesson' && dayOf(f.at) === dayOf(now))

  return (
    <div className="practice">
      <section className="today">
        <h1 className="lesson-title">{hasPractisedToday ? 'Another round?' : "Today's session"}</h1>
        <p className="lesson-text">
          {hasPractisedToday
            ? "You've already practised today. More still helps, though repeating the same things earns less."
            : 'Three things to remember, one way to cross between shapes, and a jam. About ten minutes.'}
        </p>
        <button type="button" className="play" onClick={() => open('session')}>
          Start
        </button>
      </section>

      <section className="standing" aria-label="Your progress">
        <div>
          <h2>Level {level}</h2>
          <div className="meter" role="progressbar" aria-label="EXP into this level" aria-valuemin={0} aria-valuemax={needed} aria-valuenow={into}>
            <span style={{ width: `${(into / needed) * 100}%` }} />
          </div>
          <p className="note-line">
            {into} of {needed} EXP
          </p>
        </div>
        <div>
          <h2>{week.done >= goal ? 'Goal met this week' : `${week.done} of ${goal} days this week`}</h2>
          <ol className="week">
            {week.days.map(({ day, done, isToday }, i) => (
              <li key={day} className={`${done ? 'done' : ''} ${isToday ? 'is-today' : ''}`.trim() || undefined}>
                <span aria-hidden="true">{DAY_NAMES[i]![0]}</span>
                <span className="visually-hidden">
                  {DAY_NAMES[i]}
                  {isToday ? ', today' : ''}
                  {done ? ', practised' : ''}
                </span>
              </li>
            ))}
          </ol>
          <p className="note-line">
            Aiming for{' '}
            <Picker label="Weekly goal" options={GOALS} value={goal} onChange={(weeklyGoal) => prefer({ weeklyGoal })} />
          </p>
        </div>
      </section>

      <ul className="activities">
        {OTHERS.map(({ activity, name, about }) => (
          <li key={activity}>
            <button type="button" className="activity" onClick={() => open(activity)}>
              <span>{name}</span>
              <span className="note-line">{about}</span>
            </button>
          </li>
        ))}
      </ul>

      <p className="note-line guitar-line">
        {findPreset(tuning)?.name ?? 'Custom tuning'}, {openStringNames(tuning).join(' ')}
        <button type="button" className="quiet" onClick={onChangeGuitar}>
          Change guitar
        </button>
      </p>
    </div>
  )
}
