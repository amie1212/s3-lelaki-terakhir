// Feature: ratings · 2417045
// Owner: 2417045
import { useEffect, useState } from 'react'
import { getAverageRating, subscribeToReviews } from './ratings.js'

// Live subscription to one vendor's reviews with automatic cleanup.
export function useRatings(vendorId) {
  const [state, setState] = useState({ vendorId: null, reviews: [], error: null })

  useEffect(() => {
    if (!vendorId) return undefined
    const unsubscribe = subscribeToReviews(
      vendorId,
      (reviews) => setState({ vendorId, reviews, error: null }),
      (err) => setState({ vendorId, reviews: [], error: err.message }),
    )
    return unsubscribe
  }, [vendorId])

  const ready = Boolean(vendorId) && state.vendorId === vendorId
  const reviews = ready ? state.reviews : []

  return {
    reviews,
    average: getAverageRating(reviews),
    count: reviews.length,
    loading: Boolean(vendorId) && !ready,
    error: ready ? state.error : null,
  }
}
