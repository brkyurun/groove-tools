import { DISTANCE } from './chapters/02-distance'
import { HOME } from './chapters/01-home'
import { EVIL_NOTE } from './chapters/03-evil-note'
import { OUT_OF_THE_BOX } from './chapters/04-out-of-the-box'
import { SEVEN_NOTES } from './chapters/05-seven-notes'
import type { Chapter, Lesson } from './types'

const upcoming = (number: number, title: string, promise: string): Chapter => ({ number, title, promise, lessons: [] })

export const CHAPTERS: Chapter[] = [
  HOME,
  DISTANCE,
  EVIL_NOTE,
  OUT_OF_THE_BOX,
  SEVEN_NOTES,
  upcoming(6, 'Chords inside', 'Know which notes to land on when the chord changes.'),
  upcoming(7, 'One note changes it', 'Change the mood of an idea by moving a single note.'),
  upcoming(8, 'Speed and space', 'Play busy, play sparse, and move between the two.'),
  upcoming(9, 'Outside', 'Leave the scale on purpose, and land on your feet.'),
  upcoming(10, 'The whole neck', 'Bend the rhythm and use everything together.'),
]

const LESSONS: Lesson[] = CHAPTERS.flatMap((c) => c.lessons)

export const findLesson = (id: string | null): Lesson | undefined => LESSONS.find((l) => l.id === id)

export const scaleOfLesson = (id: string): string | undefined => findLesson(id)?.scale

export const isCheck = (lesson: Lesson): boolean => lesson.steps.some((s) => s.kind === 'check')

export const lessonAfter = (lesson: Lesson): Lesson | undefined => LESSONS[LESSONS.indexOf(lesson) + 1]

export const chapterOf = (lesson: Lesson): Chapter => CHAPTERS.find((c) => c.lessons.includes(lesson))!
