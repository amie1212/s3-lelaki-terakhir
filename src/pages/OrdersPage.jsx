import { Link } from 'react-router'
import { useMyOrders } from '../hooks/useMyOrders.js'
import OrderStatus from '../components/OrderStatus.jsx'
import OrderActions from '../components/OrderActions.jsx'
import { Loading, ErrorMessage } from '../components/Status.jsx'
import OrderChat from '../features/order-chat/OrderChat.jsx'
function OrdersPage() {
  const { orders, loading, error, fromCache } = useMyOrders()

  if (loading) return <Loading />
  if (error) return <ErrorMessage message={error} onRetry={() => window.location.reload()} />

  if (orders.length === 0) {
    return (
      <div className="card">
        <h2>My Orders</h2>
        <p className="muted">No orders placed yet.</p>
        <Link
          to="/"
          className="btn"
          style={{
            display: 'inline-block',
            width: 'auto',
            marginTop: '1rem',
            textDecoration: 'none',
            textAlign: 'center',
          }}
        >
          Start ordering
        </Link>
      </div>
    )
  }

  return (
    <div>
      <h2 className="section-title">My orders</h2>
      <p className="muted">Status updates appear here live.</p>
      {fromCache && <p className="cache-note">Saved copy from your last visit.</p>}
      <ul className="order-list">
        {orders.map((order) => (
          <li key={order.id} className="card">
            <p className="cart-name">
              {order.vendorName} · pickup {order.pickupTime}
            </p>
            <p className="muted">
              {order.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}
            </p>
            <p className="muted">
              Placed{' '}
              {order.createdAt ? order.createdAt.toDate().toLocaleString('en-MY') : 'just now'}
            </p>
            <p className="price">RM {order.total.toFixed(2)}</p>
            <OrderStatus status={order.status} />
            {order.pending && (
              <p className="pending-note">
                Waiting to send: it will go automatically when you are online.
              </p>
            )}
            {order.status === 'Received' && <OrderActions order={order} />}
            {/* Feature: ratings · 2417045 */}
            {order.status === 'Collected' && (
              <Link
                to={`/vendor/${order.vendorId}#reviews`}
                className="btn btn-small rating-link"
              >
                Rate / Edit Review
              </Link>
            )}
            {/* --- */}
                        <OrderChat order={order} />
          </li>
        ))}
      </ul>
    </div>
  )
}

export default OrdersPage
