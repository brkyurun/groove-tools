import type { Shape } from '../theory/shapes'
import { CONTOUR_WIDTH, contourPath, type NeckGeometry } from './geometry'

interface Props {
  shape: Shape
  geometry: NeckGeometry
  kind: 'current' | 'neighbour'
  onSelect?: () => void
}

/** The soft area behind a shape. Neighbours can be clicked to move there; the shape stepper does the same by keyboard. */
export function Contour({ shape, geometry, kind, onSelect }: Props) {
  return (
    <path
      className={`contour contour-${kind}${onSelect ? ' contour-link' : ''}`}
      d={contourPath(shape, geometry)}
      strokeWidth={CONTOUR_WIDTH}
      strokeLinejoin="round"
      onClick={onSelect}
    />
  )
}
