// Feature: order chat · 2418497
// Owner: 2418497
import { useEffect, useState } from 'react'
import { subscribeToMessages } from './orderChat.js'

// Listens to one order's chat while the component is on screen.
export function useOrderChat(orderId) {
  const [messages, setMessages] = useState([])
  const [fromCache, setFromCache] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!orderId) return undefined
    const unsubscribe = subscribeToMessages(
      orderId,
      (list, isFromCache) => {
        setMessages(list)
        setFromCache(isFromCache)
        setError(null)
      },
      (err) => setError(err.message),
    )
    return unsubscribe // stop listening when the chat closes
  }, [orderId])

  return { messages, fromCache, error }
}