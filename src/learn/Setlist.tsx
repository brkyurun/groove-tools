import { goTo } from '../state/route'
import { findPreset, openStringNames, type Tuning } from '../theory/tunings'
import { CHAPTERS } from './course'
import type { Chapter } from './types'

interface Props {
  finished: ReadonlySet<string>
  tuning: Tuning
  onChangeGuitar: () => void
}

const isDone = (chapter: Chapter, finished: ReadonlySet<string>) =>
  chapter.lessons.length > 0 && chapter.lessons.every((l) => finished.has(l.id))

/** The course as a setlist: finished chapters are crossed off, and the current one is open. */
export function Setlist({ finished, tuning, onChangeGuitar }: Props) {
  const nextUp = CHAPTERS.flatMap((c) => c.lessons).find((l) => !finished.has(l.id))

  return (
    <>
      <h1 className="visually-hidden">Setlist</h1>
      <ol className="setlist">
        {CHAPTERS.map((chapter, i) => {
          const done = isDone(chapter, finished)
          const before = CHAPTERS[i - 1]
          const locked = before !== undefined && !isDone(before, finished)
          const written = chapter.lessons.length > 0
          const open = written && !locked
          return (
            <li key={chapter.number} className={done ? 'chapter chapter-done' : open ? 'chapter chapter-open' : 'chapter'}>
              <span className="chapter-number">{chapter.number}</span>
              <div>
                <h2>
                  <span>{chapter.title}</span>
                  {done && <span className="visually-hidden">, finished</span>}
                </h2>
                <p className="note-line">
                  {!written ? 'Still being written' : locked ? `Finish ${before.title} to open this` : chapter.promise}
                </p>
                {open && (
                  <ul className="lessons">
                    {chapter.lessons.map((lesson) => (
                      <li key={lesson.id}>
                        <button
                          type="button"
                          className={lesson === nextUp ? 'lesson-link lesson-next' : 'lesson-link'}
                          onClick={() => goTo({ mode: 'learn', lesson: lesson.id, step: 0 })}
                        >
                          <span className="lesson-mark" aria-hidden="true">
                            {finished.has(lesson.id) ? '✓' : ''}
                          </span>
                          <span>{lesson.title}</span>
                          {finished.has(lesson.id) && <span className="visually-hidden">finished,</span>}
                          <span className="note-line">{lesson.minutes} min</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          )
        })}
      </ol>
      <p className="note-line guitar-line">
        {findPreset(tuning)?.name ?? 'Custom tuning'}, {openStringNames(tuning).join(' ')}
        <button type="button" className="quiet" onClick={onChangeGuitar}>
          Change guitar
        </button>
      </p>
    </>
  )
}
