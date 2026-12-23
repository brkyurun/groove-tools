import { describe, expect, it } from 'vitest'
import type { Fact, Result } from '../state/progress'
import { SCALES } from '../theory/scales'
import { isEvenlyTuned, STANDARD, TUNING_PRESETS } from '../theory/tunings'
import { dayOf, weekStart } from './days'
import { earnings, levelFor, thisWeek, totalExp } from './rewards'
import { grade, standing } from './schedule'
import { buildSession, chooseRecalls, knownShapes, knownScales, RECALL_KINDS, recallTask, routeBpm, routeTask } from './tasks'

const at = (day: number, hour = 12) => new Date(2027, 0, day, hour).toISOString()
const recall = (id: string, day: number, result: Result, hour?: number): Fact => ({ type: 'recall', id, at: at(day, hour), result })
const jan = (day: number) => new Date(2027, 0, day, 12)
const seeded = (seed = 1) => () => (seed = (seed * 48271) % 2147483647) / 2147483647
const ITEM = 'minor-pentatonic/1/roots'
const ONE = ['minor-pentatonic']
const master = (shape: number, day: number) => RECALL_KINDS.map((k) => recall(`minor-pentatonic/${shape}/${k}`, day, 'good'))

describe('when things come back', () => {
  const dueAfter = (...facts: Fact[]) => standing(facts, ITEM).due! - dayOf(facts.at(-1)!.at)

  it('waits longer each time something is remembered, and starts over when it is missed', () => {
    const facts = [recall(ITEM, 1, 'good')]
    expect(dueAfter(...facts)).toBe(1)
    facts.push(recall(ITEM, 2, 'good'))
    expect(dueAfter(...facts)).toBe(3)
    facts.push(recall(ITEM, 5, 'close'))
    expect(dueAfter(...facts)).toBe(3)
    facts.push(recall(ITEM, 8, 'good'))
    expect(dueAfter(...facts)).toBe(7)
    facts.push(recall(ITEM, 15, 'missed'))
    expect(dueAfter(...facts)).toBe(1)
  })

  it('does not count repeats on the same day as remembering', () => {
    expect(dueAfter(recall(ITEM, 1, 'good', 9), recall(ITEM, 1, 'good', 10), recall(ITEM, 1, 'good', 11))).toBe(1)
  })

  it('grades by slips, with hints costing more', () => {
    expect([grade(0, 0), grade(1, 0), grade(2, 0), grade(0, 1), grade(3, 0), grade(1, 1)]).toEqual(['good', 'close', 'close', 'close', 'missed', 'missed'])
  })

  it('starts days at the player’s own midnight, and weeks on Monday', () => {
    expect(dayOf(at(5, 0)) - dayOf(at(4, 23))).toBe(1)
    // 4 January 2027 is a Monday.
    expect(weekStart(dayOf(at(10)))).toBe(dayOf(at(4)))
    expect(weekStart(dayOf(at(4, 0)))).toBe(dayOf(at(4)))
  })
})

describe('what to practise', () => {
  it('begins with shape 1 and adds a shape once the last is managed', () => {
    expect(knownShapes([], ONE[0]!)).toEqual([1])
    expect(knownShapes(master(1, 1).slice(1), ONE[0]!)).toEqual([1])
    expect(knownShapes(master(1, 1), ONE[0]!)).toEqual([1, 2])
    expect(knownShapes([1, 2, 5, 3, 4].flatMap((s) => master(s, 1)), ONE[0]!)).toHaveLength(5)
  })

  it('puts overdue things first, then new ones', () => {
    const ids = chooseRecalls(master(1, 1), ONE, jan(2), 4).map((i) => i.id)
    expect(ids).toEqual(['minor-pentatonic/1/roots', 'minor-pentatonic/1/degree', 'minor-pentatonic/1/shape', 'minor-pentatonic/2/roots'])
    expect(chooseRecalls(master(1, 1), ONE, jan(1), 1)[0]!.id).toBe('minor-pentatonic/2/roots')
  })

  it('always finds enough to do, even with nothing due', () => {
    const everything = [1, 2, 5, 3, 4].flatMap((s) => master(s, 1))
    expect(chooseRecalls(everything, ONE, jan(1), 3)).toHaveLength(3)
  })

  it('adds the scales of finished lessons', () => {
    const facts: Fact[] = [{ type: 'lesson', id: '5.1', at: at(1), rating: 'close' }]
    expect(knownScales(facts, (id) => (id === '5.1' ? 'minor' : undefined))).toEqual(['minor-pentatonic', 'minor'])
  })
})

describe.each(TUNING_PRESETS.filter((t) => isEvenlyTuned(t.strings)))('tasks in $name', ({ strings }) => {
  it('asks for notes that are really there, for every scale, shape and kind', () => {
    const random = seeded(3)
    for (const scale of SCALES) {
      for (const shape of [1, 2, 3, 4, 5]) {
        for (const kind of RECALL_KINDS) {
          const task = recallTask({ id: 'x', scale: scale.id, shape, kind }, [], strings, random)
          expect(task.view.current?.number, `${scale.id} ${shape}`).toBe(shape)
          expect(task.targets.length).toBeGreaterThan(0)
          expect(task.targets.some((t) => task.given.includes(t))).toBe(false)
          if (kind === 'degree') expect(new Set(task.targets.map((t) => t.degree))).toEqual(new Set([task.degree]))
        }
      }
    }
  })

  it('builds routes that climb through every note of the scale, using both shapes', () => {
    const random = seeded(5)
    for (const scale of SCALES) {
      for (let i = 0; i < 6; i++) {
        const { notes, from, to, view } = routeTask([], scale.id, strings, random)
        const scaleNotes = [...new Set(view.notes.map((n) => n.midi))].sort((a, b) => a - b)
        const start = scaleNotes.indexOf(notes[0]!.midi)
        expect(notes.map((n) => n.midi)).toEqual(scaleNotes.slice(start, start + notes.length))
        const only = (shape: typeof from, other: typeof from) =>
          notes.some((n) => shape.strings[n.string]!.includes(n.fret) && !other.strings[n.string]!.includes(n.fret))
        expect(only(from, to) && only(to, from), `${scale.id} ${from.number}-${to.number}`).toBe(true)
      }
    }
  })
})

describe('sessions', () => {
  it('has three recalls, a route and a jam', () => {
    const steps = buildSession([], ONE, STANDARD, jan(1), seeded())
    expect(steps.map((s) => s.kind)).toEqual(['recall', 'recall', 'recall', 'route', 'jam'])
    // Shape 1 is new in all three, but only introduced once.
    expect(steps.map((s) => s.kind === 'recall' && s.task.isNewShape)).toEqual([true, false, false, false, false])
  })

  it('picks up routes at the tempo they were left', () => {
    const route = (rating: 'lost' | 'close' | 'ideas'): Fact[] => [{ type: 'route', id: 'r', at: at(1), rating, bpm: 80 }]
    expect([routeBpm([], 'r'), routeBpm(route('ideas'), 'r'), routeBpm(route('close'), 'r'), routeBpm(route('lost'), 'r')]).toEqual([70, 85, 80, 70])
  })
})

describe('EXP', () => {
  const jam = (day: number, rating: 'lost' | 'close' | 'ideas', seconds = 120, id = 'a'): Fact => ({ type: 'jam', id, at: at(day), rating, seconds })

  it('is the same however players rate themselves', () => {
    expect(totalExp([jam(1, 'lost')])).toBe(totalExp([jam(1, 'ideas')]))
  })

  it('shrinks for repeats on one day, and ignores a quick listen', () => {
    expect(earnings([jam(1, 'ideas'), jam(1, 'ideas', 120, 'b'), jam(1, 'ideas'), jam(2, 'ideas')])).toEqual([20, 7, 0, 20])
    expect(earnings([jam(1, 'ideas', 20)])).toEqual([0])
  })

  it('pays more for remembering after longer breaks', () => {
    expect(earnings([recall(ITEM, 1, 'good'), recall(ITEM, 2, 'good'), recall(ITEM, 5, 'good')])).toEqual([10, 15, 20])
  })

  it('does not depend on the order facts were saved in, so devices can be merged', () => {
    const facts = [recall(ITEM, 1, 'good'), jam(1, 'close'), recall(ITEM, 2, 'good'), jam(3, 'lost')]
    expect(totalExp([...facts].reverse())).toBe(totalExp(facts))
  })

  it('turns into levels that take a little longer each time', () => {
    expect([0, 99, 100, 249, 250].map((exp) => levelFor(exp).level)).toEqual([1, 1, 2, 2, 3])
    expect(levelFor(120)).toEqual({ level: 2, into: 20, needed: 150 })
  })

  it('counts practice days this week, once each', () => {
    const week = thisWeek([jam(4, 'lost'), jam(4, 'lost'), jam(6, 'lost'), jam(3, 'lost')], jan(7))
    expect(week.done).toBe(2)
    expect(week.days.map((d) => d.done)).toEqual([true, false, true, false, false, false, false])
    expect(week.days[3]!.isToday).toBe(true)
  })
})
