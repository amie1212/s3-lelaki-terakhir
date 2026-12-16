// Feature: order chat · 2418497
// Owner: 2418497
import {
  addDoc,
  collection,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from '../../firebase.js'

export const MAX_LENGTH = 500

// orders/{orderId}/messages
function messagesCol(orderId) {
  return collection(db, 'orders', orderId, 'messages')
}

// Live list of one order's messages, oldest first. Returns unsubscribe.
export function subscribeToMessages(orderId, onData, onError) {
  const q = query(messagesCol(orderId), orderBy('createdAt'))
  return onSnapshot(
    q,
    (snapshot) => onData(snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError,
  )
}

// Add one message. senderRole is 'student' or 'vendor'.
export function sendMessage(orderId, { text, senderUid, senderRole }) {
  return addDoc(messagesCol(orderId), {
    text: text.trim().slice(0, MAX_LENGTH),
    senderUid,
    senderRole,
    createdAt: serverTimestamp(),
  })
}

// Firestore timestamp to "02:15 pm". A message just sent has no server time yet.
export function formatTime(ts) {
  return ts?.toDate
    ? ts.toDate().toLocaleTimeString('en-MY', { hour: '2-digit', minute: '2-digit' })
    : 'sending…'
}