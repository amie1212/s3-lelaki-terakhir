// Feature: Promotions
// Owner: 2412833
import { useEffect, useState } from 'react'
import { subscribeToPromos } from './promos.js'

// Live subscription to promos with automatic unsubscribe and offline cache metadata.
export function usePromos(vendorId = null) {
  const key = vendorId ?? 'all'
  const [state, setState] = useState({ key: null, promos: [], fromCache: false, error: null })

  useEffect(() => {
    const unsubscribe = subscribeToPromos(
      vendorId,
      ({ promos, fromCache }) => setState({ key, promos, fromCache, error: null }),
      (err) => setState({ key, promos: [], fromCache: false, error: err.message }),
    )
    return unsubscribe
  }, [vendorId, key])

  return {
    promos: state.key === key ? state.promos : [],
    fromCache: state.key === key ? state.fromCache : false,
    loading: state.key !== key,
    error: state.key === key ? state.error : null,
  }
}