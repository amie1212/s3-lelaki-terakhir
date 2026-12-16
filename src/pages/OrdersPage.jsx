import { Link } from 'react-router'
import { useMyOrders } from '../hooks/useMyOrders.js'
import OrderStatus from '../components/OrderStatus.jsx'
import OrderActions from '../components/OrderActions.jsx'
import { Loading, ErrorMessage } from '../components/Status.jsx'
import { BagIcon, ClockIcon } from '../components/Icons.jsx'

function OrdersPage() {
  const { orders, loading, error } = useMyOrders()

  if (loading) return <Loading />
  if (error) return <ErrorMessage message={error} onRetry={() => window.location.reload()} />

  if (orders.length === 0) {
    return (
      <div className="card empty-state">
        <div className="empty-state-icon">
          <BagIcon size={22} />
        </div>
        <h2>No orders yet</h2>
        <p className="muted">When you place an order, live kitchen status updates appear here.</p>
        <Link to="/" className="btn btn-small">
          Start ordering
        </Link>
      </div>
    )
  }

  return (
    <section>
      <div className="section-header">
        <div>
          <h2 className="section-title">My orders</h2>
          <p className="muted">Status updates appear here live.</p>
        </div>
        <span className="section-count">
          {orders.length} {orders.length === 1 ? 'order' : 'orders'}
        </span>
      </div>

      <ul className="order-list">
        {orders.map((order) => (
          <li key={order.id} className="card order-card">
            <div className="order-card-head">
              <div className="order-vendor-row">
                <p className="order-vendor-name">{order.vendorName}</p>
                <span className="order-pickup-pill">
                  <ClockIcon size={13} />
                  Pickup {order.pickupTime}
                </span>
              </div>
              <p className="order-total">RM {Number(order.total).toFixed(2)}</p>
            </div>

            <p className="order-items-line">
              {order.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}
            </p>
            <p className="order-time-meta">
              Placed{' '}
              {order.createdAt ? order.createdAt.toDate().toLocaleString('en-MY') : 'just now'}
            </p>

            <OrderStatus status={order.status} />
            {order.status === 'Received' && <OrderActions order={order} />}
          </li>
        ))}
      </ul>
    </section>
  )
}

export default OrdersPage
