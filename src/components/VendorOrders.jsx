import { useSubscription } from '../hooks/useSubscription.js'
import { STATUSES, subscribeToVendorOrders, updateOrderStatus } from '../services/orders.js'

function VendorOrders({ ownerUid }) {
  const { data: orders } = useSubscription(subscribeToVendorOrders, [ownerUid], [])
  const active = orders.filter((order) => order.status !== 'Collected')

  return (
    <div className="card">
      <div className="section-header">
        <h3>Incoming orders</h3>
        <span className="tag tag-accent tabular">{active.length} active</span>
      </div>

      {active.length === 0 && <p className="muted">No incoming orders right now.</p>}
      {active.length > 0 && (
        <ul className="cart-list">
          {active.map((order) => {
            // the status AFTER order.status in STATUSES
            const next = STATUSES[STATUSES.indexOf(order.status) + 1]
            return (
              <li key={order.id} className="cart-line">
                <div>
                  <p className="cart-name tabular">
                    {order.studentName} &middot; {order.pickupTime}
                  </p>
                  <p className="muted">
                    {order.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}
                  </p>
                </div>
                <span className="tag">{order.status}</span>
                {next && (
                  <button
                    type="button"
                    className="btn btn-small"
                    onClick={() => updateOrderStatus(order.id, next)}
                  >
                    Mark {next}
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export default VendorOrders
