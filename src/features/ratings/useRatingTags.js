// Feature: ratings · 2417045
// Owner: 2417045
import { useEffect, useState } from 'react'

// Loaded over HTTP, so the service worker can cache it (my route in vite.config.js)
export function useRatingTags() {
  const [tags, setTags] = useState([])
  useEffect(() => {
    let cancelled = false
    fetch('/data/ratings.json')
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Failed to load tags'))))
      .then((data) => {
        if (!cancelled && Array.isArray(data?.tags)) {
          setTags(data.tags)
        }
      })
      .catch(() => {
        if (!cancelled) setTags([])
      })
    return () => {
      cancelled = true
    }
  }, [])

  return tags
}