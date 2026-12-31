// Feature: queue estimator · 2417175
// Owner: 2417175
import { useEffect, useState } from 'react'
import { useOnlineStatus } from '../../hooks/useOnlineStatus.js'
import { useSubscription } from '../../hooks/useSubscription.js'
import { subscribeToVendorOrders } from '../../services/orders.js'
import { setPrepMinutes, setQueueOpen } from '../../services/vendors.js'
import { DEFAULT_PREP_MINUTES, MAX_PREP_MINUTES, estimateWait } from './queue.js'

// The vendor side of the feature: set the cooking time, and keep the public
// queue count in step with the orders this shop can see.
function QueueSettings({ vendor }) {
  const online = useOnlineStatus()
  const { data: orders, loading: ordersLoading, error: ordersError } = useSubscription(
    subscribeToVendorOrders,
    [vendor.ownerUid],
    [],
  )
  const activeOrders = orders.filter((order) => order.status !== 'Collected')
  const queueCount = Math.min(activeOrders.length, 100)
  const [minutes, setMinutes] = useState(vendor.prepMinutes ?? DEFAULT_PREP_MINUTES)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  // Students cannot read other students' orders, so the count has to be copied
  // onto the shop document. While this dashboard is open it stays in step.
  // Skip while the orders listener is still loading: the initial [] would
  // otherwise write queueOpen = 0 over the real count on a slow connection.
  useEffect(() => {
    if (ordersLoading || ordersError) return
    if (vendor.queueOpen === queueCount) return
    const timer = setTimeout(() => {
      setQueueOpen(vendor.id, queueCount).catch((err) => setError(err.message))
    }, 600)
    return () => clearTimeout(timer)
  }, [queueCount, ordersError, ordersLoading, vendor.id, vendor.queueOpen])

  function handleSave(event) {
    event.preventDefault()
    const value = Number(minutes)
    if (!Number.isInteger(value) || value < 1 || value > MAX_PREP_MINUTES) {
      setError(`Choose a whole number between 1 and ${MAX_PREP_MINUTES}.`)
      return
    }
    setError('')
    setPrepMinutes(vendor.id, value).catch((err) => setError(err.code || err.message))
    setMessage(
      online
        ? 'Saved. Students see the new estimate immediately.'
        : 'Saved on this device. Will sync when back online.',
    )
  }

  const preview = ordersLoading ? null : estimateWait(minutes, activeOrders.length)

  return (
    <form className="card queue-settings" onSubmit={handleSave}>
      <h3>Queue estimator</h3>
      <p className="muted">
        How long does one order take you? Students see the wait as this time ×
        the orders you have not finished.
      </p>

      {vendor.fromCache && <p className="cache-note">Saved copy from your last visit.</p>}
      {vendor.pending && (
        <p className="pending-note" role="status">
          Waiting to send
        </p>
      )}

      <div className="queue-settings-row">
        <label htmlFor="prep-minutes">Minutes per order</label>
        <input
          id="prep-minutes"
          name="prepMinutes"
          type="number"
          min="1"
          max={MAX_PREP_MINUTES}
          step="1"
          value={minutes}
          onChange={(event) => {
            setMinutes(event.target.value)
            setMessage('')
          }}
        />
        <button type="submit" className="btn btn-small">
          Save
        </button>
      </div>

      <p className="muted">
        {ordersLoading
          ? 'Loading the current orders…'
          : `Right now: ${activeOrders.length} ${
              activeOrders.length === 1 ? 'order' : 'orders'
            } in the queue · students see ${
              preview ? `about ${preview.minutes} min` : 'no estimate yet'
            }.`}
      </p>

      {activeOrders.length > 0 && (
        <ul className="cart-list queue-list">
          {activeOrders.map((order) => (
            <li key={order.id} className="cart-line">
              <span className="cart-name">{order.studentName}</span>
              <span className="tag">{order.status}</span>
              <span className="muted">pickup {order.pickupTime}</span>
              {order.pending && <small className="pending-note">Waiting to send</small>}
            </li>
          ))}
        </ul>
      )}

      {message && <p className="queue-ok">{message}</p>}
      {(error || ordersError) && (
        <p className="field-error" role="alert">
          {error || `Could not load orders: ${ordersError}`}
        </p>
      )}
    </form>
  )
}

export default QueueSettings
