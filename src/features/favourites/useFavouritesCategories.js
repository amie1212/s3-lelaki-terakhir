// Feature: favourites · 2416229
// Owner: 2416229
import { useEffect, useState } from 'react'

// Loaded over HTTP, so the service worker caches it (my route in vite.config.js).
export function useFavouritesCategories() {
  const [categories, setCategories] = useState([])

  useEffect(() => {
    let cancelled = false
    fetch('/data/favourites.json')
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Failed to load categories'))))
      .then((data) => {
        if (!cancelled && Array.isArray(data?.categories)) {
          setCategories(data.categories)
        }
      })
      .catch(() => {
        if (!cancelled) setCategories([]) // offline and never loaded before
      })
    return () => {
      cancelled = true
    }
  }, [])

  return categories
}
