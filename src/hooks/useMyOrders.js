import { useEffect, useState } from 'react'
import { subscribeToMyOrders } from '../services/orders.js'
import { useAuth } from './useAuth.js'

export function useMyOrders() {
  const { user } = useAuth()
  const uid = user?.uid ?? null
  const [state, setState] = useState({ uid: null, orders: [], fromCache: false, error: null })

  useEffect(() => {
    if (!uid) return undefined
    const unsubscribe = subscribeToMyOrders(
      uid,
      (orders, fromCache = false) => setState({ uid, orders, fromCache, error: null }),
      (err) => setState({ uid, orders: [], fromCache: false, error: err.message }),
    )
    return unsubscribe
  }, [uid])

  const loading = Boolean(uid) && state.uid !== uid
  return {
    orders: uid && state.uid === uid ? state.orders : [],
    loading,
    error: uid && state.uid === uid ? state.error : null,
    fromCache: uid && state.uid === uid ? state.fromCache : false,
  }
}
