import { describe, expect, it } from 'vitest'
import facts from '../../docs/lesson-facts.md?raw'
import { DEFAULT_SELECTION, explore } from '../state/explorer'
import { findScale } from '../theory/scales'
import { isEvenlyTuned, TUNING_PRESETS } from '../theory/tunings'
import { Scheduler } from '../audio/scheduler'
import { CHAPTERS, isCheck } from './course'
import type { Lesson, Step } from './types'
import { fillNames, findTargets, lessonCrossing, lessonView } from './view'

const lessons = CHAPTERS.flatMap((c) => c.lessons)
/** Everything a lesson says, apart from what's in 'Dig deeper'. */
const mainText = (step: Step): string[] => [
  step.title,
  ...[step.text].flat(),
  ...(step.kind === 'check' ? step.questions.flatMap((q) => [q.ask, ...q.options, q.because]) : []),
]
const deeperText = (step: Step): string[] => (step.kind === 'why' && step.deeper ? [step.deeper.title, ...step.deeper.text] : [])
const words = (text: string[]) => text.join(' ').split(/\s+/).length
/** The part of the facts file about one lesson. */
const factsAbout = (lesson: Lesson) => facts.split(/^## /m).find((part) => part.startsWith(`${lesson.id} ${lesson.title}\n`))
const tunings = TUNING_PRESETS.filter((t) => isEvenlyTuned(t.strings))
/** Words in a lesson before it asks for too much at once. About 160 is the aim. */
const LONGEST = 180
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
    const compared = lesson.steps.flatMap((s) => (s.kind === 'why' ? (s.compare ?? []) : [])).filter((c) => c.name !== 'One half step')
    for (const { play } of compared) expect(play.flat().filter((n) => !inScale.has(n % 12))).toEqual([])
  })

  it('stays short', () => {
    expect(lesson.steps.length).toBeLessThanOrEqual(5)
    if (!isCheck(lesson)) expect(words(lesson.steps.flatMap(mainText))).toBeLessThanOrEqual(LONGEST)
  })

  it('has its facts written down, word for word', () => {
    const about = factsAbout(lesson)
    expect(about, 'no entry in docs/lesson-facts.md').toBeDefined()
    const said = lesson.steps.flatMap((s) => [...mainText(s), ...deeperText(s)]).join(' ')
    const stated = [...about!.matchAll(/^\| "(.+?)" \| (.+) \|$/gm)]
    if (!isCheck(lesson)) expect(stated.length).toBeGreaterThan(0)
    for (const [, statement, basis] of stated) {
      expect(said).toContain(statement)
      for (const [, name] of basis!.matchAll(/\[(.+?)\]/g)) expect(facts).toContain(`- [${name}](https://`)
    }
  })

  it('asks questions with one right answer, about something already taught', () => {
    const taught = lessons.slice(0, lessons.indexOf(lesson)).map((l) => l.id)
    for (const step of lesson.steps) {
      if (step.kind !== 'check') continue
      for (const { options, right, lesson: source } of step.questions) {
        expect(new Set(options).size).toBe(options.length)
        expect(options[right]).toBeDefined()
        expect(taught).toContain(source)
      }
      // Always picking the same place shouldn't get anyone through.
      expect(new Set(step.questions.map((q) => q.right)).size).toBeGreaterThan(1)
    }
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
      const [, home, end] = crossing.route.filter((n) => n.string === lesson.crosses)
      expect(home).toMatchObject({ isRoot: true })
      expect(end!.degree).toBe('♭3')
      const said = /slides from fret (\d+) to fret (\d+)/.exec(lesson.steps.flatMap(mainText).join(' '))
      if (said) expect([home!.fret, end!.fret]).toEqual([Number(said[1]), Number(said[2])])
      expect(crossing.to.number).toBe(view.current!.number + 1)
    }

    for (const step of lesson.steps) {
      const text = [...mainText(step), ...deeperText(step)].map((t) => fillNames(t, view)).join(' ')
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

it('offers deeper theory in every lesson but the checks', () => {
  const without = lessons.filter((l) => !isCheck(l)).filter((l) => !l.steps.some((s) => s.kind === 'why' && s.deeper))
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

describe('shapes 3, 4 and 5, as lessons 4.5 to 4.7 describe them', () => {
  const shape = (strings: readonly number[], where: number) => {
    const view = lessonView({ scale: 'minor-pentatonic', where }, strings)
    const notes = view.notes.filter((n) => view.current!.strings[n.string]!.includes(n.fret))
    const homes = notes.filter((n) => n.isRoot && n.string <= 3).map((n) => [n.string, n.fret])
    return { view, notes, homes, frets: view.current!.strings.slice(0, 4) }
  }

  it.each(tunings)('joins shapes 2 to 5 to the next by one note a string, and shape 5 to shape 1, in $name', ({ strings }) => {
    for (const where of [2, 3, 4, 5]) {
      const { current, next } = shape(strings, where).view
      expect(next!.number).toBe((where % 5) + 1)
      current!.strings.forEach((frets, s) => {
        expect(frets).toHaveLength(2)
        expect(next!.strings[s]![0]).toBe(frets.at(-1))
      })
    }
  })

  it.each(tunings)('puts home where the lessons say, in $name', ({ strings }) => {
    const three = shape(strings, 3)
    expect(three.view.pitches.slice(0, 4).map((p) => (p - strings[0]!) % 12)).toEqual([5, 7, 10, 0])
    expect(three.frets.slice(0, 3)).toEqual([[5, 7], [5, 7], [5, 7]])
    expect(three.homes).toEqual([[1, 7]])
    // The same note as home in shape 2, at fret 2 on the next string.
    expect(shape(strings, 2).homes).toEqual([[2, 2]])
    expect(strings[1]! + 7).toBe(strings[2]! + 2)

    expect(shape(strings, 4).homes).toEqual([[1, 7], [3, 9]])
    expect(strings[3]! + 9).toBe(strings[1]! + 7 + 12)
    expect(shape(strings, 5).frets.map((f) => f.at(-1))).toEqual([12, 12, 12, 12])
  })

  it.each(tunings)('moves as one block when home moves to fret 5, in $name', ({ strings }) => {
    const at = (number: number) => explore({ ...DEFAULT_SELECTION, root: (strings[0]! + 5) % 12, scale: findScale('minor-pentatonic')!, tuning: strings, shape: number, octave: 0 }).current!.strings.slice(0, 4)
    expect(at(1)[0]![0]).toBe(5)
    expect(at(2)[0]![0]).toBe(8)
    const five = at(5).flat()
    expect([Math.min(...five), Math.max(...five)]).toEqual([2, 5])
  })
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

  it('is Dorian but for its sixth note, and the pentatonic plus 2 without it', () => {
    const [five, seven, dorian] = [semitones('minor-pentatonic'), semitones('minor'), semitones('dorian')]
    expect(seven.map((n) => (n === 8 ? 9 : n))).toEqual(dorian)
    expect(seven.filter((n) => n !== 8)).toEqual([...five, 2].sort((a, b) => a - b))
    expect(seven.slice(0, 2)).toEqual([0, 2])
    expect(seven[seven.indexOf(7) + 1]).toBe(8)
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

describe('overtones, as lessons 2.2 and 3.1 describe them', () => {
  /** How many of the first sixteen overtones of the lower note the higher one also has, close enough to blend. */
  const shared = (semitones: number) => {
    const has = (tone: number) => Array.from({ length: 16 }, (_, i) => 2 ** (semitones / 12) * (i + 1)).some((o) => Math.abs(1200 * Math.log2(o / tone)) < 5)
    return Array.from({ length: 16 }, (_, i) => i + 1).filter(has).length
  }

  it('gives 5 the most in common with home of the notes in the scale', () => {
    const others = [3, 5, 10].map(shared)
    expect(shared(7)).toBeGreaterThan(Math.max(...others))
  })

  it('leaves a tritone with almost nothing in common', () => {
    expect(shared(6)).toBeLessThanOrEqual(1)
  })
})

it('tunes the third and second strings four half steps apart, the outer pair the same, and the rest five apart', () => {
  for (const { strings } of tunings) {
    const gaps = strings.slice(1).map((s, i) => s - strings[i]!).reverse()
    expect(gaps).toEqual(gaps.map((_, i) => (i === 1 ? 4 : 5)))
    expect(strings.at(-1)! - strings.at(-6)!).toBe(24)
  }
})

it('puts home an octave up at fret 2, two strings over, as lesson 1.1 says', () => {
  for (const { strings } of tunings) expect(strings[2]! + 2).toBe(strings[0]! + 12)
})

describe('where notes fall between clicks, as lessons 2.5 and 2.6 say', () => {
  /** Places inside the second beat, from 0 at its click to 1 at the next, as the app really plays them. */
  const places = (notesPerBeat: number) => {
    const notes: number[] = []
    const clicks: number[] = []
    const output = { note: (_: number[], time: number) => void notes.push(time), click: (time: number) => void clicks.push(time) }
    new Scheduler([40, 40], () => ({ bpm: 60, notesPerBeat, loop: true, click: true }), output, 0).advance(12)
    // Four clicks of count-in come first.
    const beat = clicks[5]!
    return notes.filter((t) => t > beat - 0.001 && t < beat + 0.999).map((t) => Math.round((t - beat) * 1000) / 1000)
  }

  it('puts the "and" halfway, for two and for four', () => {
    expect(places(2)).toEqual([0, 0.5])
    expect(places(4)).toEqual([0, 0.25, 0.5, 0.75])
  })

  it('puts triplets on either side of the "and"', () => {
    expect(places(3)).toEqual([0, 0.333, 0.667])
  })
})

it('crosses the bar line with the flat five where lesson 3.5 says it does', () => {
  const lesson = lessons.find((l) => l.id === '3.5')!
  const play = lesson.steps.find((s) => s.kind === 'play')!
  for (const { strings } of tunings) {
    const notes: { above: number; beat: number }[] = []
    const output = { note: ([pitch]: number[], time: number) => void notes.push({ above: (pitch! - strings[0]!) % 12, beat: ((time - 4) % 4) + 1 }), click: () => {} }
    // At 60 bpm a beat is a second, and four of them are counted in.
    new Scheduler(lessonView(lesson, strings).pitches, () => ({ bpm: 60, notesPerBeat: play.perClick!, loop: true, click: true }), output, 0).advance(100)
    const first = notes.findIndex((n) => n.above === 6)
    expect(notes.slice(first, first + 2)).toEqual([{ above: 6, beat: 4 }, { above: 7, beat: 1 }])
    expect(new Set(notes.filter((n) => n.above === 6).map((n) => n.beat))).toEqual(new Set([4, 2]))
  }
})
