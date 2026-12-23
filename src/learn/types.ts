import type { LabelMode } from '../neck/NoteMarker'

export interface Comparison {
  name: string
  /** Groups of notes played one after another, in half steps above home. A few plain notes, never a riff. */
  play: readonly (readonly number[])[]
}

/** Home, then the other note, then both at once. */
export const against = (semitones: number): Comparison['play'] => [[0], [semitones], [0, semitones]]

/** Extra theory for the curious. It stays closed until asked for, so nothing later may rely on it. */
export interface Deeper {
  title: string
  text: string[]
}

/**
 * Text may contain {1}, {b3}, {4}, {5} and so on. They become the names of
 * those notes in the player's own tuning.
 */
export type Step =
  /** Plays the lesson's shape up and down. */
  | { kind: 'hear'; title: string; text: string }
  | { kind: 'why'; title: string; text: string[]; show?: string[]; compare?: Comparison[]; deeper?: Deeper }
  | {
      kind: 'find'
      title: string
      text: string
      /** Scale degrees to find, such as '1' or 'b3'. */
      degrees: string[]
      /** Only these frets count, both included. */
      from?: number
      upTo: number
      /** First and last string that count, from 0 for the lowest. Left out, it's the four lowest. */
      strings?: readonly [number, number]
    }
  /** The shape looped over the metronome, to play along with. */
  | { kind: 'play'; title: string; text: string; bpm: number }
  /** Improvising over a metronome, with one limit to push against. */
  | { kind: 'jam'; title: string; text: string; bpm: number }

export interface Lesson {
  /** Chapter and place in it, such as '1.2'. Saved in progress and links, so it must never change meaning. */
  id: string
  title: string
  minutes: number
  scale: string
  labels: LabelMode
  /** Which shape to look at, or just the lowest string up to fret 12. Left out, it's shape 1. */
  where?: number | 'one-string'
  /** Also uses the next shape up the neck, and plays across into it. */
  crosses?: boolean
  steps: Step[]
}

export interface Chapter {
  number: number
  title: string
  /** What you'll be able to do. */
  promise: string
  /** Empty until it's written. */
  lessons: Lesson[]
}
