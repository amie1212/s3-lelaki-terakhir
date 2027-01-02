// Feature: Promotions
// Owner: 2412833
import { useState } from 'react'
import { useOnlineStatus } from '../../hooks/useOnlineStatus.js'
import { usePromos } from './usePromos.js'
import { createPromo, deletePromo, setPromoActive } from './promos.js'

function PromoManager({ vendor, ownerUid }) {
  const online = useOnlineStatus()
  const { promos, fromCache, loading, error: loadError } = usePromos(vendor.id)
  const [code, setCode] = useState('')
  const [discountPercent, setDiscountPercent] = useState('10')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  function handleCreate(e) {
    e.preventDefault()
    const cleanCode = code.trim().toUpperCase()
    const percent = Number(discountPercent)

    if (cleanCode.length < 3 || cleanCode.length > 20) {
      return setError('Promo code must be 3 to 20 characters.')
    }
    if (!Number.isInteger(percent) || percent < 1 || percent > 50) {
      return setError('Discount must be a whole number from 1% to 50%.')
    }
    if (promos.some((p) => p.code === cleanCode)) {
      return setError('You already have a promo with that code.')
    }

    setError('')
    // Fire without await so offline writes update the local cache immediately.
    createPromo({
      vendorId: vendor.id,
      vendorName: vendor.name,
      vendorOwnerUid: ownerUid,
      code: cleanCode,
      discountPercent: percent,
    }).catch((err) => setError(err.code || err.message))

    setCode('')
    setDiscountPercent('10')
    setMessage(
      online
        ? 'Promo added.'
        : 'Saved on this device. Will sync when back online.',
    )
  }

  function handleToggleActive(promoId, active) {
    setError('')
    setMessage(online ? '' : 'Change saved on this device. Will sync when back online.')
    setPromoActive(promoId, active).catch((err) => setError(err.code || err.message))
  }

  function handleDelete(promoId) {
    setError('')
    setMessage(online ? '' : 'Delete queued. Will sync when back online.')
    deletePromo(promoId).catch((err) => setError(err.code || err.message))
  }

  return (
    <section>
      <h3 className="section-title">Promotions</h3>
      {fromCache && <p className="cache-note">Saved copy from your last visit.</p>}
      <div className="dash-grid">
        <div className="card">
          {loading && <p className="muted">Loading promos…</p>}
          {loadError && <p className="field-error">{loadError}</p>}
          {!loading && promos.length === 0 && (
            <p className="muted">No promo codes yet. Add one on the right.</p>
          )}
          {promos.length > 0 && (
            <ul className="cart-list">
              {promos.map((promo) => (
                <li key={promo.id} className="cart-line">
                  <div>
                    <p className="cart-name">{promo.code}</p>
                    <p className="muted">{promo.discountPercent}% off</p>
                    {promo.pending && <small className="pending-note">Waiting to send</small>}
                  </div>
                  <label>
                    <input
                      type="checkbox"
                      checked={Boolean(promo.active)}
                      onChange={(e) => handleToggleActive(promo.id, e.target.checked)}
                    />{' '}
                    Active
                  </label>
                  <button
                    type="button"
                    className="link danger"
                    onClick={() => handleDelete(promo.id)}
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <form className="card form" onSubmit={handleCreate}>
          <h3>Add a promo code</h3>

          <label htmlFor="promo-code">Code</label>
          <input
            id="promo-code"
            value={code}
            onChange={(e) => {
              setCode(e.target.value)
              setMessage('')
            }}
            placeholder="e.g. MCD10"
          />

          <label htmlFor="promo-percent">Discount (%)</label>
          <input
            id="promo-percent"
            type="number"
            min="1"
            max="50"
            step="1"
            value={discountPercent}
            onChange={(e) => {
              setDiscountPercent(e.target.value)
              setMessage('')
            }}
          />

          {message && <p className="queue-ok">{message}</p>}
          {error && (
            <p className="field-error" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="btn">
            Add promo
          </button>
        </form>
      </div>
    </section>
  )
}

export default PromoManager