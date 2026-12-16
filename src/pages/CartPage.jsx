import { useState } from 'react'
import { useNavigate, Link } from 'react-router'
import { useCart } from '../hooks/useCart.js'
import { useAuth } from '../hooks/useAuth.js'
import { placeOrders } from '../services/orders.js'
import CartItem from '../components/CartItem.jsx'
import CheckoutForm from '../components/CheckoutForm.jsx'
import { BagIcon } from '../components/Icons.jsx'
import PromoInput from '../features/promos/PromoInput.jsx'
import { calculateDiscount } from '../features/promos/promos.js'
import { usePromos } from '../features/promos/usePromos.js'

function CartPage() {
  const { cart, total, changeQty, removeFromCart, clearCart } = useCart()
  const { user } = useAuth()
  const { promos, error: promosError } = usePromos()
  const [appliedPromo, setAppliedPromo] = useState(null)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  if (cart.length === 0) {
    return (
      <div className="card empty-state">
        <div className="empty-state-icon">
          <BagIcon size={22} />
        </div>
        <h2>Your cart is empty</h2>
        <p className="muted">Pick something from a campus menu first to start your order.</p>
        <Link to="/" className="btn btn-small">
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
    setError('')
    try {
      await placeOrders(user, cart, details, activePromo)
      setAppliedPromo(null)
      clearCart()
      navigate('/orders')
    } catch (err) {
      setError(`Could not place the order: ${err.message}`)
    }
  }

  return (
    <section>
      <div className="section-header">
        <h2 className="section-title">Your Cart</h2>
        <span className="section-count">
          {cart.length} {cart.length === 1 ? 'item' : 'items'}
        </span>
      </div>

      <div className="cart-layout">
        <div className="stack-md">
          <div className="card">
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

            <div className="cart-summary">
              <div className="summary-row">
                <span>Subtotal</span>
                <span>RM {total.toFixed(2)}</span>
              </div>
              {discount > 0 && (
                <div className="summary-row discount">
                  <span>Promo ({activePromo.code})</span>
                  <span>-RM {discount.toFixed(2)}</span>
                </div>
              )}
              <div className="cart-total">
                <span>Total</span>
                <span>RM {finalTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <PromoInput
            availablePromos={availablePromos}
            loadError={promosError}
            appliedPromo={activePromo}
            onApply={setAppliedPromo}
          />
        </div>

        <div className="checkout-col">
          {error && (
            <p className="field-error mb-md" role="alert">
              {error}
            </p>
          )}
          <CheckoutForm defaultName={user?.displayName ?? ''} onPlaceOrder={handlePlaceOrder} />
        </div>
      </div>
    </section>
  )
}

export default CartPage
