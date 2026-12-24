import { type Explorer, shapesBeside } from '../state/explorer'
import { isWide, type Shape } from '../theory/shapes'

/** 'E shape' where CAGED letters apply, otherwise 'Shape 1 of 5'. */
export function shapeName({ current, shapes }: Explorer): string {
  if (!current) return 'Full neck'
  if (current.letter) return `${current.letter} shape`
  return `Shape ${current.number} of ${new Set(shapes.map((s) => s.number)).size}`
}

interface Props {
  view: Explorer
  leftHanded: boolean
  onSelect: (shape: Shape) => void
}

export function ShapeStepper({ view, leftHanded, onSelect }: Props) {
  const { current } = view
  if (!current) return <p className="note-line">{view.problem ?? 'Every note of the scale'}</p>

  const { left, right } = shapesBeside(view, leftHanded)

  const arrow = (shape: Shape | null, symbol: string, label: string) => (
    <button
      type="button"
      className="quiet"
      aria-label={label}
      disabled={!shape}
      onClick={() => shape && onSelect(shape)}
    >
      {symbol}
    </button>
  )

  return (
    <div className="stepper">
      {arrow(left, '←', leftHanded ? 'Next shape' : 'Previous shape')}
      <span className="stepper-label" aria-live="polite">
        {shapeName(view)}
      </span>
      {arrow(right, '→', leftHanded ? 'Previous shape' : 'Next shape')}
      {isWide(current) && <p className="note-line">Wide stretch</p>}
    </div>
  )
}
