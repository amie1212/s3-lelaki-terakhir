// Feature: favourites · 2416229
// Owner: 2416229
import { useEffect, useState } from 'react'
import { useAuth } from '../../hooks/useAuth.js'
import {
  removeFavourite,
  saveFavourite,
  subscribeToFavourites,
} from './favourites.js'

// Live subscription to the current user's favourites with automatic unsubscribe.
export function useFavourites() {
  const { user } = useAuth()
  const uid = user?.uid ?? null
  const [state, setState] = useState({
    uid: null,
    items: [],
    fromCache: false,
    error: null,
  })

  useEffect(() => {
    if (!uid) return undefined
    const unsubscribe = subscribeToFavourites(
      uid,
      ({ items, fromCache }) => setState({ uid, items, fromCache, error: null }),
      (err) => setState({ uid, items: [], fromCache: false, error: err.message }),
    )
    return unsubscribe
  }, [uid])

  const ready = Boolean(uid) && state.uid === uid
  const favourites = ready ? state.items : []
  const fromCache = ready ? state.fromCache : false
  const loading = Boolean(uid) && !ready
  const error = ready ? state.error : null

  const favouriteIds = new Set(favourites.map((item) => item.id))

  function isFavourite(itemId) {
    return favouriteIds.has(itemId)
  }

  // Offline, awaiting setDoc/deleteDoc waits until the phone reconnects.
  // Fire without await so the local cache updates the UI at once.
  function toggleFavourite(item, onError) {
    if (!uid || !item?.id) return
    const write = favouriteIds.has(item.id)
      ? removeFavourite(uid, item.id)
      : saveFavourite(uid, item)
    write.catch((err) => onError?.(err))
  }

  function remove(itemId, onError) {
    if (!uid) return
    removeFavourite(uid, itemId).catch((err) => onError?.(err))
  }

  return {
    favourites,
    fromCache,
    isFavourite,
    toggleFavourite,
    remove,
    loading,
    error,
    signedIn: Boolean(uid),
  }
}
