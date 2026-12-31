// Feature: order chat · 2418497
// Owner: 2418497
import { useState } from 'react'
import { useAuth } from '../../hooks/useAuth.js'
import { useOrderChat } from './useOrderChat.js'
import { useQuickReplies } from './useQuickReplies.js'
import { MAX_LENGTH, formatTime, sendMessage } from './orderChat.js'

// The open chat box. It only mounts when open, so it only listens when open.
function ChatBox({ order, onClose }) {
  const { user } = useAuth()
  const { messages, fromCache, error } = useOrderChat(order.id)
  const [text, setText] = useState('')
  const [sendError, setSendError] = useState(null)

  // Same account as the order's student = student; otherwise the shop.
  const myRole = user.uid === order.studentUid ? 'student' : 'vendor'
  const quickReplies = useQuickReplies(myRole)

  // No await: offline, it would wait until the phone reconnects. Firestore shows
  // the message at once from its cache and sends it later.
  function handleSubmit(e) {
    e.preventDefault()
    if (!text.trim()) return
    setSendError(null)
    sendMessage(order.id, { text, senderUid: user.uid, senderRole: myRole }).catch((err) =>
      setSendError(err.message),
    )
    setText('')
  }

  return (
    <div className="chat">
      <div className="chat-head">
        <strong>Order chat</strong>
        <button type="button" className="btn btn-small btn-outline" onClick={onClose}>
          Close
        </button>
      </div>

      {error && <p className="muted">Chat unavailable: {error}</p>}

      {fromCache && <p className="cache-note">Saved copy from your last visit.</p>}

      <ul className="chat-list">
        {messages.length === 0 && <li className="muted">No messages yet.</li>}
        {messages.map((m) => (
          <li key={m.id} className={m.senderUid === user.uid ? 'chat-msg mine' : 'chat-msg'}>
            <span className="chat-who">
              {m.senderRole === 'vendor' ? 'Shop' : 'Student'} · {formatTime(m.createdAt)}
            </span>
            <p>{m.text}</p>
            {m.pending && <small className="pending-note">Waiting to send</small>}
          </li>
        ))}
      </ul>

      {quickReplies.length > 0 && (
        <div className="chat-quick">
          {quickReplies.map((reply) => (
            <button
              key={reply}
              type="button"
              className="btn btn-small btn-outline"
              onClick={() => setText(reply)}
            >
              {reply}
            </button>
          ))}
        </div>
      )}

      <form className="chat-form" onSubmit={handleSubmit}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={MAX_LENGTH}
          placeholder="Type a message"
          aria-label="Message"
        />
        <button className="btn btn-small" disabled={!text.trim()}>
          Send
        </button>
      </form>
      {sendError && <p className="muted">Not sent: {sendError}</p>}
    </div>
  )
}

function OrderChat({ order }) {
  const [open, setOpen] = useState(false)

  if (!open) {
    return (
      <button type="button" className="btn btn-small btn-outline" onClick={() => setOpen(true)}>
        Chat
      </button>
    )
  }
  return <ChatBox order={order} onClose={() => setOpen(false)} />
}

export default OrderChat