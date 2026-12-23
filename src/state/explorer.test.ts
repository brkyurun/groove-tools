import { describe, expect, it } from 'vitest'
import { findScale } from '../theory/scales'
import { DEFAULT_SELECTION, explore } from './explorer'

describe('explore', () => {
  it('starts on A minor pentatonic, box 1', () => {
    const view = explore(DEFAULT_SELECTION)
    expect(view.noteNames).toEqual(['A', 'C', 'D', 'E', 'G'])
    expect(view.current).toMatchObject({ number: 1, low: 5, high: 8 })
    expect(view.previous?.number).toBe(5)
    expect(view.next?.number).toBe(2)
  })

  it('swaps to the matching system when the scale changes', () => {
    const major = { ...DEFAULT_SELECTION, scale: findScale('major')! }
    expect(explore(major).system).toBe('position')
    expect(explore({ ...DEFAULT_SELECTION, system: 'three' }).system).toBe('box')
  })

  it('never leaves the neck empty when a shape or octave does not exist', () => {
    expect(explore({ ...DEFAULT_SELECTION, shape: 7, octave: 5 }).current).toMatchObject({ number: 5, octave: 0 })
  })

  it('plays the shape from its lowest to its highest note, and each pitch once on the full neck', () => {
    const { pitches } = explore(DEFAULT_SELECTION)
    expect(pitches).toEqual([45, 48, 50, 52, 55, 57, 60, 62, 64, 67, 69, 72])
    const full = explore({ ...DEFAULT_SELECTION, system: 'full' }).pitches
    expect(full).toEqual([...new Set(full)].sort((a, b) => a - b))
    expect(full.at(-1)).toBe(88)
  })

  it('uses the preferred spelling where it reads well and ignores it elsewhere', () => {
    const flat = { ...DEFAULT_SELECTION, root: 6, accidental: -1 as const, scale: findScale('major')! }
    expect(explore(flat).noteNames[0]).toBe('G♭')
    expect(explore({ ...flat, accidental: null }).noteNames[0]).toBe('F♯')
    const aFlatOnly = explore({ ...flat, root: 8, accidental: 1 })
    expect(aFlatOnly.noteNames[0]).toBe('A♭')
    expect(aFlatOnly.otherRootName).toBeNull()
  })

  it('shows the full neck for tunings that cannot form shapes', () => {
    const view = explore({ ...DEFAULT_SELECTION, tuning: [40, 45, 50, 50, 59, 64] })
    expect(view.system).toBe('full')
    expect(view.current).toBeNull()
    expect(view.notes.length).toBeGreaterThan(0)
    expect(view.problem).not.toBeNull()
  })
})
