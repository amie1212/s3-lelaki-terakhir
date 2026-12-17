// Feature: ratings · 2417045
// Owner: 2417045
import { useState } from 'react'

const STARS = [1, 2, 3, 4, 5]

// Displays 5 stars, or lets the user pick 1–5 stars when onChange is passed.
function RatingStars({ value = 0, onChange = null, disabled = false }) {
  const [hover, setHover] = useState(0)

  if (!onChange) {
    const filled = Math.round(Number(value) || 0)
    return (
      <span className="rating-stars" aria-label={`${value} out of 5 stars`}>
        {STARS.map((star) => (
          <span key={star} className={star <= filled ? 'star filled' : 'star'} aria-hidden="true">
            {star <= filled ? '★' : '☆'}
          </span>
        ))}
      </span>
    )
  }

  const active = hover || value
  return (
    <div
      className="rating-stars"
      role="group"
      aria-label="Choose star rating"
      onMouseLeave={() => setHover(0)}
    >
      {STARS.map((star) => (
        <button
          key={star}
          type="button"
          className={star <= active ? 'star-btn filled' : 'star-btn'}
          disabled={disabled}
          aria-label={`${star} ${star === 1 ? 'star' : 'stars'}`}
          aria-pressed={value === star}
          onMouseEnter={() => setHover(star)}
          onClick={() => onChange(star)}
        >
          {star <= active ? '★' : '☆'}
        </button>
      ))}
    </div>
  )
}

export default RatingStars
