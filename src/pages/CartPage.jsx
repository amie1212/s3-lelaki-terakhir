import { useState } from 'react'
import { useNavigate, Link } from 'react-router'
import { useCart } from '../hooks/useCart.js'
import { useAuth } from '../hooks/useAuth.js'
import { useOnlineStatus } from '../hooks/useOnlineStatus.js'
import { placeOrders } from '../services/orders.js'
import CartItem from '../components/CartItem.jsx'
import CheckoutForm from '../components/CheckoutForm.jsx'
import PromoInput from '../features/promos/PromoInput.jsx'
import { calculateDiscount } from '../features/promos/promos.js'
import { usePromos } from '../features/promos/usePromos.js'

function CartPage() {
  const { cart, total, changeQty, removeFromCart, clearCart } = useCart()
  const { user, profile } = useAuth()
  const online = useOnlineStatus()
  const { promos, error: promosError } = usePromos()
  const [appliedPromo, setAppliedPromo] = useState(null)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  if (cart.length === 0) {
    return (
      <div className="card">
        <h2>Your Cart</h2>
        <p className="muted">Your cart is empty. Pick something from a menu first.</p>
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
          Browse vendors
        </Link>
      </div>
    )
  }

  const vendorIds = [...new Set(cart.map((line) => line.item.vendorId))]
  const availablePromos = promos.filter(
    (p) => p.active !== false && vendorIds.includes(p.vendorId),
  )
  const activePromo = appliedPromo
    ? (availablePromos.find((p) => p.id === appliedPromo.id) ?? null)
    : null
  const matchingSubtotal = activePromo
    ? cart
        .filter((line) => line.item.vendorId === activePromo.vendorId)
        .reduce((sum, { item, qty }) => sum + item.price * qty, 0)
    : 0
  const discount = activePromo
    ? calculateDiscount(matchingSubtotal, activePromo.discountPercent)
    : 0
  const finalTotal = Math.round((total - discount) * 100) / 100

  async function handlePlaceOrder(details) {
    if (submitting) return
    setError('')
    setSubmitting(true)
    if (!online) {
      placeOrders(user, cart, details, activePromo, { offline: true }).catch((err) =>
        console.error('Order not synced:', err),
      )
      setAppliedPromo(null)
      clearCart()
      setSubmitting(false)
      navigate('/orders')
      return
    }
    try {
      await placeOrders(user, cart, details, activePromo)
      setAppliedPromo(null)
      clearCart()
      navigate('/orders')
    } catch (err) {
      setError(`Could not place the order: ${err.message}`)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="cart-layout">
      <div>
        <div className="card">
          <h2>Your Cart</h2>
          <ul className="cart-list">
            {cart.map((line) => (
              <CartItem
                key={line.item.id}
                line={line}
                onChangeQty={changeQty}
                onRemove={removeFromCart}
              />
            ))}
          </ul>
          {discount > 0 && (
            <p className="muted" style={{ textAlign: 'right', marginTop: '0.75rem' }}>
              Subtotal: RM {total.toFixed(2)} · Promo ({activePromo.code}): -RM{' '}
              {discount.toFixed(2)}
            </p>
          )}
          <p className="cart-total">Total: RM {finalTotal.toFixed(2)}</p>
        </div>

        <PromoInput
          availablePromos={availablePromos}
          loadError={promosError}
          appliedPromo={activePromo}
          onApply={setAppliedPromo}
        />
      </div>

      <div>
        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}
        <CheckoutForm
          defaultName={profile?.name || user?.displayName || ''}
          busy={submitting}
          onPlaceOrder={handlePlaceOrder}
        />
      </div>
    </div>
  )
}

export default CartPage