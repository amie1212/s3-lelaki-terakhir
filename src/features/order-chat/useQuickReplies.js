// Feature: order chat · 2418497
// Owner: 2418497
import { useEffect, useState } from 'react'

// Loaded over HTTP, so the service worker caches it (my route in vite.config.js).
// role is 'student' or 'vendor': each side gets its own ready-made messages.
export function useQuickReplies(role) {
  const [replies, setReplies] = useState({})

  useEffect(() => {
    fetch('/data/order-chat.json')
      .then((res) => res.json())
      .then((data) => setReplies(data))
      .catch(() => setReplies({})) // offline and never loaded before
  }, [])

  return replies[role] ?? []
}