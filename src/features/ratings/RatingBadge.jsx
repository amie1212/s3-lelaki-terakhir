// Feature: ratings · 2417045
// Owner: 2417045
import { useRatings } from './useRatings.js'

// Compact average rating pill shown in the top-right corner of VendorCard.
function RatingBadge({ vendorId }) {
  const { average, count, loading } = useRatings(vendorId)
  if (loading) return null

  if (count === 0) {
    return <span className="rating-badge empty">No reviews</span>
  }

  return (
    <span className="rating-badge" aria-label={`Rated ${average.toFixed(1)} out of 5 (${count} reviews)`}>
      {average.toFixed(1)} ★ ({count})
    </span>
  )
}

export default RatingBadge
