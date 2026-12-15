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
  const [state, setState] = useState({ uid: null, items: [], error: null })

  useEffect(() => {
    if (!uid) return undefined
    const unsubscribe = subscribeToFavourites(
      uid,
      (items) => setState({ uid, items, error: null }),
      (err) => setState({ uid, items: [], error: err.message }),
    )
    return unsubscribe
  }, [uid])

  const favourites = uid && state.uid === uid ? state.items : []
  const loading = Boolean(uid) && state.uid !== uid
  const error = uid && state.uid === uid ? state.error : null

  const favouriteIds = new Set(favourites.map((item) => item.id))

  function isFavourite(itemId) {
    return favouriteIds.has(itemId)
  }

  async function toggleFavourite(item) {
    if (!uid || !item?.id) return
    if (favouriteIds.has(item.id)) {
      await removeFavourite(uid, item.id)
    } else {
      await saveFavourite(uid, item)
    }
  }

  async function remove(itemId) {
    if (!uid) return
    await removeFavourite(uid, itemId)
  }

  return {
    favourites,
    isFavourite,
    toggleFavourite,
    remove,
    loading,
    error,
    signedIn: Boolean(uid),
  }
}
