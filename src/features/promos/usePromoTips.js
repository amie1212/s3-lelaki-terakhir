// Feature: Promotions
// Owner: 2412833
import { useEffect, useState } from 'react'

// Loaded over HTTP, so the service worker caches it via our route in vite.config.js.
export function usePromoTips() {
  const [tips, setTips] = useState([])

  useEffect(() => {
    let cancelled = false
    fetch('/data/promos.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json()
      })
      .then((data) => {
        if (!cancelled) setTips(Array.isArray(data.tips) ? data.tips : [])
      })
      .catch(() => {
        if (!cancelled) setTips([]) // offline and never cached before
      })
    return () => {
      cancelled = true
    }
  }, [])

  return tips
}