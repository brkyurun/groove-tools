import { describe, expect, it } from 'vitest'
import { findScale } from '../theory/scales'
import { isEvenlyTuned, TUNING_PRESETS } from '../theory/tunings'
import { CHAPTERS } from './course'
import { fillNames, findTargets, lessonCrossing, lessonView } from './view'

const lessons = CHAPTERS.flatMap((c) => c.lessons)
const tunings = TUNING_PRESETS.filter((t) => isEvenlyTuned(t.strings))
const NUMBERS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']

it('gives every lesson its own id, which progress relies on', () => {
  expect(new Set(lessons.map((l) => l.id)).size).toBe(lessons.length)
})

describe.each(lessons)('lesson $id, $title', (lesson) => {
  it('ends by improvising', () => {
    expect(lesson.steps.at(-1)!.kind).toBe('jam')
  })

  it('plays only notes of its scale when comparing, except where the point is a clash', () => {
    const inScale = new Set<number>(findScale(lesson.scale)!.tones.map((t) => t.semitones))
    const compared = lesson.steps.flatMap((s) => (s.kind === 'why' ? (s.compare ?? []) : [])).filter((c) => c.name !== 'Half step')
    for (const { play } of compared) expect(play.flat().filter((n) => !inScale.has(n % 12))).toEqual([])
  })

  it.each(tunings)('works in $name', ({ strings }) => {
    const view = lessonView(lesson, strings)
    if (lesson.where === 'one-string') {
      expect(view.notes.map((n) => n.fret)).toEqual([0, 3, 5, 7, 10, 12])
    } else if (lesson.where) {
      expect(view.current).toMatchObject({ number: lesson.where, octave: 0 })
    } else {
      // The shape sits at the nut, with home on the open lowest string.
      expect(view.current).toMatchObject({ number: 1, low: 0 })
      expect(view.current!.strings[0]).toContain(0)
    }

    const crossing = lessonCrossing(lesson, view)
    if (crossing) {
      // Both shapes meet at home, where the text says to slide from.
      const slide = crossing.route.filter((n) => n.string === 2).map((n) => n.fret)
      expect(slide).toEqual([0, 2, 5])
      expect(crossing.route.find((n) => n.string === 2 && n.fret === 2)!.isRoot).toBe(true)
      expect(crossing.to.number).toBe(view.current!.number + 1)
    }

    for (const step of lesson.steps) {
      const deeper = step.kind === 'why' && step.deeper ? [step.deeper.title, ...step.deeper.text] : []
      const text = [step.title, ...[step.text].flat(), ...deeper].map((t) => fillNames(t, view)).join(' ')
      expect(text).not.toMatch(/[{}]/)

      if (step.kind === 'find') {
        const count = findTargets(step, view).length
        expect(count).toBeGreaterThan(0)
        // Where the text promises a number, it has to be right.
        const promised = /There are (\w+)\.|all (\w+) notes/.exec(step.text)
        if (promised) expect(NUMBERS[count]).toBe(promised[1] ?? promised[2])
      }
    }
  })
})

it('offers deeper theory in every lesson', () => {
  const without = lessons.filter((l) => !l.steps.some((s) => s.kind === 'why' && s.deeper))
  expect(without.map((l) => l.id)).toEqual([])
})

it('keeps the flat five between clicks where lesson 3.3 says it is', () => {
  const lesson = lessons.find((l) => l.id === '3.3')!
  for (const { strings } of tunings) {
    const { pitches } = lessonView(lesson, strings)
    const places = pitches.flatMap((pitch, i) => ((pitch - strings[0]!) % 12 === 6 ? [i] : []))
    expect(places.length).toBeGreaterThan(1)
    // Two notes to a click, so every second note falls between them.
    expect(places.filter((i) => i % 2 === 0)).toEqual([])
  }
})

it('shares the highest note of shape 1 with shape 2 on every string, as lesson 4.2 says', () => {
  for (const { strings } of tunings) {
    const { current, next } = lessonView({ scale: 'minor-pentatonic' }, strings)
    current!.strings.forEach((frets, s) => expect(next!.strings[s]).toContain(frets.at(-1)))
  }
})

it('repeats the two lowest strings an octave up, two strings over and two frets up', () => {
  for (const { strings } of tunings) {
    const { notes, current } = lessonView({ scale: 'minor-pentatonic' }, strings)
    const low = notes.filter((n) => n.string < 2 && current!.strings[n.string]!.includes(n.fret))
    expect(low.length).toBe(4)
    for (const n of low) expect(notes.find((m) => m.string === n.string + 2 && m.fret === n.fret + 2)?.midi).toBe(n.midi + 12)
  }
})

describe('what chapter 5 says about the natural minor scale', () => {
  const semitones = (scale: string) => findScale(scale)!.tones.map((t) => t.semitones as number)
  const gaps = (notes: number[]) => notes.map((n, i) => (notes[i + 1] ?? 12) - n)

  it('is the minor pentatonic with its two wide gaps filled', () => {
    const [five, seven] = [semitones('minor-pentatonic'), semitones('minor')]
    expect(gaps(five)).toEqual([3, 2, 2, 3, 2])
    expect(seven.filter((n) => !five.includes(n))).toEqual([2, 8])
    expect(Math.max(...gaps(seven))).toBe(2)
  })

  it('has the same notes as the major scale that starts on ♭3', () => {
    const fromFlatThree = semitones('major').map((n) => (n + 3) % 12)
    expect(fromFlatThree.sort((a, b) => a - b)).toEqual(semitones('minor'))
  })

  it.each(tunings)('uses each letter once, and mostly three notes to a string, in $name', ({ strings }) => {
    const { notes, current } = lessonView({ scale: 'minor' }, strings)
    expect([...new Set(notes.map((n) => n.name))].map((n) => n[0]).sort()).toEqual([...'ABCDEFG'])
    const threes = current!.strings.filter((frets) => frets.length === 3)
    expect(threes.length).toBeGreaterThan(strings.length / 2)
  })

  it('asks and answers with phrases that differ only in the last note', () => {
    const why = lessons.find((l) => l.id === '5.4')!.steps.find((s) => s.kind === 'why')!
    const [question, answer] = why.compare!.map((c) => c.play.flat())
    expect(question!.slice(0, -1)).toEqual(answer!.slice(0, -1))
    expect(answer!.at(-1)).toBe(0)
  })
})
