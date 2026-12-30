import { useState } from 'react'

interface StarRatingProps {
  rating: number
  size?: 'sm' | 'md' | 'lg'
  showNumber?: boolean
  interactive?: boolean
  onChange?: (rating: number) => void
}

const sizeMap = {
  sm: 'text-sm',
  md: 'text-lg',
  lg: 'text-2xl',
}

function getStarChar(position: number, rating: number): string {
  if (rating >= position) return '★'
  if (rating >= position - 0.5) return '⯨'
  return '☆'
}

export default function StarRating({
  rating,
  size = 'md',
  showNumber = false,
  interactive = false,
  onChange,
}: StarRatingProps) {
  const [hovered, setHovered] = useState(0)

  const displayRating = interactive && hovered > 0 ? hovered : rating

  return (
    <span className={`inline-flex items-center gap-1 ${sizeMap[size]}`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          className={`leading-none ${
            interactive
              ? 'cursor-pointer select-none transition-transform hover:scale-110'
              : ''
          } ${
            star <= Math.round(displayRating)
              ? 'text-yellow-400'
              : 'text-gray-300'
          }`}
          onMouseEnter={interactive ? () => setHovered(star) : undefined}
          onMouseLeave={interactive ? () => setHovered(0) : undefined}
          onClick={interactive && onChange ? () => onChange(star) : undefined}
          role={interactive ? 'button' : undefined}
          aria-label={interactive ? `Rate ${star} stars` : undefined}
        >
          {getStarChar(star, displayRating)}
        </span>
      ))}
      {showNumber && (
        <span className="text-gray-600 font-semibold ml-1 text-sm">
          {rating.toFixed(1)}
        </span>
      )}
    </span>
  )
}
