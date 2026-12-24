import { describe, expect, it } from 'vitest'
import { findScale } from '../theory/scales'
import { shapesOnNeck, type Shape } from '../theory/shapes'
import { STANDARD } from '../theory/tunings'
import { contourPath, NECK_WIDTH, neckGeometry } from './geometry'

const right = neckGeometry(false)
const left = neckGeometry(true)
const shape = (strings: number[][]): Shape => ({ number: 1, octave: 0, strings, low: 0, high: 0, letter: null })
const xs = (path: string) => path.slice(1, -1).split('L').map((p) => Number(p.split(' ')[0]))

describe('neck geometry', () => {
  it('mirrors frets for left-handed players but keeps string order', () => {
    expect(left.fretX(5)).toBe(NECK_WIDTH - right.fretX(5))
    expect(left.stringY(0)).toBe(right.stringY(0))
    expect(right.stringY(5)).toBeLessThan(right.stringY(0))
  })

  it('fills a one-string dent in the outline but keeps wider ones', () => {
    const path = xs(contourPath(shape([[2, 5], [2, 5], [2, 4], [2, 5], [3, 5], [2, 5]]), right))
    expect(new Set(path)).toEqual(new Set([right.fretX(2), right.fretX(5)]))

    const box1 = xs(contourPath(shape([[5, 8], [5, 7], [5, 7], [5, 7], [5, 8], [5, 8]]), right))
    expect(box1).toContain(right.fretX(7))
  })

  it('always draws the same number of points so shapes can morph', () => {
    const shapes = shapesOnNeck(STANDARD, findScale('major')!, 7, 'three')
    expect(new Set(shapes.map((s) => xs(contourPath(s, right)).length))).toEqual(new Set([12]))
  })
})
