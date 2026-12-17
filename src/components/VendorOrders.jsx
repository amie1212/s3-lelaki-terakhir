import { useState } from 'react'
import { useSubscription } from '../hooks/useSubscription.js'
import { STATUSES, subscribeToVendorOrders, updateOrderStatus } from '../services/orders.js'
import OrderChat from '../features/order-chat/OrderChat.jsx'

function VendorOrders({ ownerUid }) {
  const { data: orders, error } = useSubscription(subscribeToVendorOrders, [ownerUid], [])
  const [actionError, setActionError] = useState('')
  const [busyOrderId, setBusyOrderId] = useState(null)
  const active = orders.filter((order) => order.status !== 'Collected')

  async function handleStatus(order, next) {
    setActionError('')
    setBusyOrderId(order.id)
    try {
      await updateOrderStatus(order.id, next)
    } catch (err) {
      setActionError(err.message)
    } finally {
      setBusyOrderId(null)
    }
  }

  return (
    <div className="card" style={{ marginTop: '1rem' }}>
      <h3>Incoming orders ({active.length})</h3>
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
      {actionError && (
        <p className="field-error" role="alert">
          {actionError}
        </p>
      )}
      {active.length === 0 && <p className="muted">No incoming orders right now.</p>}
      <ul className="cart-list">
        {active.map((order) => {
          // the status AFTER order.status in STATUSES
          const next = STATUSES[STATUSES.indexOf(order.status) + 1]
          return (
            <li key={order.id} className="cart-line">
              <div>
                <p className="cart-name">
                  {order.studentName} · {order.pickupTime}
                </p>
                <p className="muted">
                  {order.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}
                </p>
                <OrderChat order={order} />
              </div>
              <p className="tag">{order.status}</p>
              {next && (
                <button
                  className="btn btn-small"
                  disabled={busyOrderId === order.id}
                  onClick={() => handleStatus(order, next)}
                >
                  {busyOrderId === order.id ? 'Saving…' : `Mark ${next}`}
                </button>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default VendorOrders