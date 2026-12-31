// Feature: queue estimator · 2417175
// Owner: 2417175
import { useEffect, useState } from 'react'

// Loaded over HTTP, so the service worker caches it (my route in vite.config.js).
export function useQueueTips() {
  const [tips, setTips] = useState([])

  useEffect(() => {
    let cancelled = false
    fetch('/data/queue.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json()
      })
      .then((data) => {
        if (!cancelled) setTips(Array.isArray(data.tips) ? data.tips : [])
      })
      .catch(() => {
        if (!cancelled) setTips([]) // offline and never loaded before
      })
    return () => {
      cancelled = true
    }
  }, [])

  return tips
}
