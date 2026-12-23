import { describe, expect, it } from 'vitest'
import { mod } from './notes'
import { findScale, type Scale, SCALES } from './scales'
import { FRET_COUNT, isWide, PLAYABLE_SPAN, type Shape, shapesOnNeck, type System, systemLabel, systemsFor, shapeProblem } from './shapes'
import { STANDARD, TUNING_PRESETS, type Tuning } from './tunings'

const A = 9
const G = 7
const tuning = (id: string): Tuning => TUNING_PRESETS.find((t) => t.id === id)!.strings
const text = (shape: Shape | undefined) => shape?.strings.map((s) => s.join(' ')).join(' | ')
const shape = (t: Tuning, scale: string, root: number, system: System, number: number) =>
  shapesOnNeck(t, findScale(scale)!, root, system).find((s) => s.number === number && s.octave === 0)

describe('known shapes in standard tuning', () => {
  it.each([
    [1, '5 8 | 5 7 | 5 7 | 5 7 | 5 8 | 5 8'],
    [2, '8 10 | 7 10 | 7 10 | 7 9 | 8 10 | 8 10'],
    [3, '10 12 | 10 12 | 10 12 | 9 12 | 10 13 | 10 12'],
    [4, '0 3 | 0 3 | 0 2 | 0 2 | 1 3 | 0 3'],
    [5, '3 5 | 3 5 | 2 5 | 2 5 | 3 5 | 3 5'],
  ])('A minor pentatonic box %i', (number, expected) => {
    expect(text(shape(STANDARD, 'minor-pentatonic', A, 'box', number))).toBe(expected)
  })

  it('G major, three notes per string, from the root', () => {
    expect(text(shape(STANDARD, 'major', G, 'three', 1))).toBe('3 5 7 | 3 5 7 | 4 5 7 | 4 5 7 | 5 7 8 | 5 7 8')
  })

  it.each([
    [1, 'E', '2 3 5 | 2 3 5 | 2 4 5 | 2 4 5 | 3 5 | 2 3 5'],
    [2, 'D', '5 7 8 | 5 7 | 4 5 7 | 4 5 7 | 5 7 8 | 5 7 8'],
    [3, 'C', '7 8 10 | 7 9 10 | 7 9 10 | 7 9 | 7 8 10 | 7 8 10'],
    [4, 'A', '10 12 | 9 10 12 | 9 10 12 | 9 11 12 | 10 12 13 | 10 12'],
  ])('G major CAGED position %i is the %s shape', (number, letter, expected) => {
    const found = shape(STANDARD, 'major', G, 'position', number)
    expect(found?.letter).toBe(letter)
    expect(text(found)).toBe(expected)
  })

  it('A blues adds only the flat five to box 1', () => {
    expect(text(shape(STANDARD, 'blues', A, 'box', 1))).toBe('5 8 | 5 6 7 | 5 7 | 5 7 8 | 5 8 | 5 8')
  })
})

describe('tunings', () => {
  it('keeps the same shapes when every string moves by the same amount', () => {
    for (const scale of SCALES) {
      for (const system of systemsFor(scale, STANDARD)) {
        const standard = shapesOnNeck(STANDARD, scale, A, system)
        const flat = shapesOnNeck(tuning('eb-standard'), scale, A - 1, system)
        expect(flat).toEqual(standard)
      }
    }
  })

  it('moves only the lowest string of box 1 in drop D', () => {
    expect(text(shape(tuning('drop-d'), 'minor-pentatonic', A, 'box', 1))).toBe('7 10 | 5 7 | 5 7 | 5 7 | 5 8 | 5 8')
  })

  it('extends box 1 across a seventh string, with its root on the lowest one', () => {
    const shapes = shapesOnNeck(tuning('7-standard'), findScale('minor-pentatonic')!, 11, 'box').filter((s) => s.number === 1)
    expect(shapes.map(text)).toEqual([
      '0 3 | 0 2 | 0 2 | 0 2 4 | 2 | 0 3 | 0 2',
      '12 15 | 12 14 | 12 14 | 12 14 | 11 14 | 12 15 | 12 14',
    ])
    expect(shapes.every((s) => s.letter === null)).toBe(true)
  })

  it('gives shapes that just miss the nut an open position', () => {
    expect(text(shape(STANDARD, 'major', A, 'position', 4))).toBe('0 2 4 | 0 2 4 | 0 2 4 | 1 2 | 0 2 3 | 0 2')
  })

  it('uses CAGED names only where they are accurate', () => {
    expect(systemLabel('position', tuning('d-standard'))).toBe('CAGED')
    expect(systemLabel('position', tuning('dadgad'))).toBe('Positions')
    expect(shape(tuning('dadgad'), 'major', G, 'position', 1)?.letter).toBeNull()
  })

  it('offers only the full neck when shapes cannot work, and says why', () => {
    const major = findScale('major')!
    const crossed = [40, 45, 50, 50, 59, 64]
    const tooWide = [28, 38, 48, 58, 66, 71]
    for (const odd of [crossed, tooWide]) {
      expect(systemsFor(major, odd)).toEqual(['full'])
      expect(shapeProblem(major, odd)).not.toBeNull()
      expect(shapesOnNeck(odd, major, G, 'position')).toEqual([])
    }
    expect(shapeProblem(major, STANDARD)).toBeNull()
  })
})

/** Whole set of shapes, no empty strings, and no skipped or repeated pitch inside any of them. */
function expectSound(t: Tuning, scale: Scale, root: number, system: System) {
  const pitches = new Set(scale.tones.map((tone) => mod(root + tone.semitones, 12)))
  const shapes = shapesOnNeck(t, scale, root, system)
  const count = system === 'three' ? 7 : 5
  expect([...new Set(shapes.map((s) => s.number))].sort()).toEqual(Array.from({ length: count }, (_, i) => i + 1))

  for (const s of shapes) {
    const where = `tuning ${t} ${scale.id} root ${root} shape ${s.number}: ${text(s)}`
    const sounding = s.strings.flatMap((frets, i) => frets.map((f) => t[i]! + f)).sort((a, b) => a - b)
    const expected: number[] = []
    for (let p = sounding[0]!; p <= sounding.at(-1)!; p++) if (pitches.has(mod(p, 12))) expected.push(p)
    expect(sounding, where).toEqual(expected)
    expect(s.low, where).toBeGreaterThanOrEqual(0)
    expect(s.high, where).toBeLessThanOrEqual(FRET_COUNT)
    expect(s.high - s.low, where).toBeLessThanOrEqual(PLAYABLE_SPAN)
    expect(s.strings.every((frets) => frets.length > 0), where).toBe(true)
  }
  return shapes
}

describe('every scale, root, system and preset tuning', () => {
  const cases = TUNING_PRESETS.flatMap((t) =>
    SCALES.flatMap((scale) => systemsFor(scale, t.strings).filter((s) => s !== 'full').map((system) => ({ t, scale, system }))),
  )

  it.each(cases)('$t.name, $scale.name, $system', ({ t, scale, system }) => {
    for (let root = 0; root < 12; root++) {
      const shapes = expectSound(t.strings, scale, root, system)
      if (system !== 'three') expect(shapes.some(isWide)).toBe(false)

      // Shape 1 always offers the root on the lowest string.
      const first = shapes.find((s) => s.number === 1)!
      expect(first.strings[0]!.some((f) => mod(t.strings[0]! + f, 12) === root)).toBe(true)
    }
  })
})

it('stays sound on arbitrary custom tunings', () => {
  let seed = 7
  const random = (below: number) => (seed = (seed * 48271) % 2147483647) % below
  let checked = 0
  for (let i = 0; i < 2400; i++) {
    const strings = 6 + (i % 2)
    const tuning = [28 + random(14)]
    while (tuning.length < strings) tuning.push(tuning.at(-1)! + 1 + random(9))
    const scale = SCALES[random(SCALES.length)]!
    for (const system of systemsFor(scale, tuning)) {
      if (system === 'full') continue
      expectSound(tuning, scale, random(12), system)
      checked++
    }
  }
  expect(checked).toBeGreaterThan(200)
})
