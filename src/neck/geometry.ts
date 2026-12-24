import type { Shape } from '../theory/shapes'
import { FRET_COUNT } from '../theory/shapes'

/** All sizes are SVG units; the neck scales to the width it is given. */
export const CELL = 48
export const ROW = 36
export const NOTE_RADIUS = 13
export const CONTOUR_WIDTH = 35
/** Room for the open string names. */
const NAME_COLUMN = 30
const TOP = 24

export const NECK_WIDTH = NAME_COLUMN + CELL * (FRET_COUNT + 1) + 6

/** Frets with inlays on a real neck. These numbers are emphasised. */
export const MARKER_FRETS: ReadonlySet<number> = new Set([3, 5, 7, 9, 12, 15, 17, 19, 21, 24])

export interface NeckGeometry {
  /** Where the outermost strings lie, and the whole drawing's height. */
  top: number
  bottom: number
  height: number
  /** Baseline of the fret numbers. */
  numberY: number
  /** Centre of a fret's playing area. Fret 0 is the open string. */
  fretX: (fret: number) => number
  /** The wire at the end of a fret. Wire 0 is the nut. */
  wireX: (fret: number) => number
  /** Highest string at the top, as in tab. */
  stringY: (string: number) => number
  nameX: number
}

export function neckGeometry(leftHanded: boolean, stringCount = 6): NeckGeometry {
  const bottom = TOP + ROW * (stringCount - 1)
  const place = (x: number) => (leftHanded ? NECK_WIDTH - x : x)
  return {
    top: TOP,
    bottom,
    height: bottom + 52,
    numberY: bottom + 38,
    fretX: (fret) => place(NAME_COLUMN + CELL * (fret + 0.5)),
    wireX: (fret) => place(NAME_COLUMN + CELL * (fret + 1)),
    stringY: (string) => bottom - ROW * string,
    nameX: place(12),
  }
}

/**
 * Fills a dent that is only one string deep, so the outline reads as one calm
 * area. `outward` is -1 for the nut side and 1 for the bridge side.
 */
function smoothEdge(frets: number[], outward: -1 | 1): number[] {
  return frets.map((fret, s) => {
    const below = frets[s - 1]
    const above = frets[s + 1]
    if (below === undefined || above === undefined) return fret
    const nearest = outward < 0 ? Math.max(below, above) : Math.min(below, above)
    return outward < 0 ? Math.min(fret, nearest) : Math.max(fret, nearest)
  })
}

/** Outline around the outermost notes of every string. Every shape has the same number of points, so one can morph into another. */
export function contourPath(shape: Shape, { fretX, stringY }: NeckGeometry): string {
  const nutSide = smoothEdge(shape.strings.map((frets) => frets[0]!), -1)
  const bridgeSide = smoothEdge(shape.strings.map((frets) => frets.at(-1)!), 1)
  const point = (fret: number, s: number) => `${fretX(fret)} ${stringY(s)}`
  return `M${[...nutSide.map(point), ...bridgeSide.map(point).reverse()].join('L')}Z`
}
