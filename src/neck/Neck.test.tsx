import { describe, expect, it } from 'vitest'
import { DEFAULT_SELECTION, explore } from '../state/explorer'
import { noteTowards } from './Neck'

const { notes } = explore(DEFAULT_SELECTION)
const at = (string: number, fret: number) => notes.find((n) => n.string === string && n.fret === fret)!
const go = (from: [number, number], key: string, leftHanded = false) => {
  const next = noteTowards(at(...from), key, notes, leftHanded)
  return next && [next.string, next.fret]
}

describe('moving between notes with arrow keys', () => {
  it('follows the neck as drawn', () => {
    expect(go([0, 5], 'ArrowRight')).toEqual([0, 8])
    expect(go([0, 5], 'ArrowRight', true)).toEqual([0, 3])
    expect(go([0, 8], 'ArrowUp')).toEqual([1, 7])
    expect(go([1, 7], 'ArrowDown')).toEqual([0, 8])
  })

  it('stops at the edges', () => {
    expect(go([5, 5], 'ArrowUp')).toBeUndefined()
    expect(go([0, 0], 'ArrowLeft')).toBeUndefined()
  })
})
