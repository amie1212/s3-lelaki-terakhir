// Feature: ratings · 2417045
// Owner: 2417045

import { useEffect, useState } from 'react'
import { getAverageRating, subscribeToReviews } from './ratings.js'

export function useRatings(vendorId) {
  const [state, setState] = useState({
    vendorId: null,
    reviews: [],
    fromCache: false,
    error: null,
  })

  useEffect(() => {
    if (!vendorId) return undefined
    const unsubscribe = subscribeToReviews(
      vendorId,
      ({ reviews, fromCache }) => setState({ vendorId, reviews, fromCache, error: null }),
      (err) => setState({ vendorId, reviews: [], fromCache: false, error: err.message }),
    )
    return unsubscribe
  }, [vendorId])

  const ready = Boolean(vendorId) && state.vendorId === vendorId
  const reviews = ready ? state.reviews : []

  return {
    reviews,
    average: getAverageRating(reviews),
    count: reviews.length,
    fromCache: ready ? state.fromCache : false,
    loading: Boolean(vendorId) && !ready,
    error: ready ? state.error : null,
  }
}