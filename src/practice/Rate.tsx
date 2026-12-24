import type { Rating } from '../state/progress'

interface Props {
  question: string
  names: Record<Rating, string>
  onRate: (rating: Rating) => void
}

const ORDER: Rating[] = ['lost', 'close', 'ideas']

export function Rate({ question, names, onRate }: Props) {
  return (
    <div className="rate" role="group" aria-label={question}>
      <p>{question}</p>
      <div className="options">
        {ORDER.map((rating) => (
          <button key={rating} type="button" className="option" onClick={() => onRate(rating)}>
            {names[rating]}
          </button>
        ))}
      </div>
    </div>
  )
}
