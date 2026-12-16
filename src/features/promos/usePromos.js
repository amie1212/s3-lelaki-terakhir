// Feature: Promotions
// Owner: 2412833
import { useEffect, useState } from 'react'
import { subscribeToPromos } from './promos.js'

// Live subscription to promos with automatic unsubscribe when vendorId changes or unmounts.
export function usePromos(vendorId = null) {
  const key = vendorId ?? 'all'
  const [state, setState] = useState({ key: null, promos: [], error: null })

  useEffect(() => {
    const unsubscribe = subscribeToPromos(
      vendorId,
      (promos) => setState({ key, promos, error: null }),
      (err) => setState({ key, promos: [], error: err.message }),
    )
    return unsubscribe
  }, [vendorId, key])

  return {
    promos: state.key === key ? state.promos : [],
    loading: state.key !== key,
    error: state.key === key ? state.error : null,
  }
}