// Feature: Promotions
// Owner: 2412833
import { useState } from 'react'
import { usePromos } from './usePromos.js'
import { createPromo, deletePromo, setPromoActive } from './promos.js'

function PromoManager({ vendor, ownerUid }) {
  const { promos, loading, error: loadError } = usePromos(vendor.id)
  const [code, setCode] = useState('')
  const [discountPercent, setDiscountPercent] = useState('10')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleCreate(e) {
    e.preventDefault()
    if (busy) return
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
    setBusy(true)
    try {
      await createPromo({
        vendorId: vendor.id,
        vendorName: vendor.name,
        vendorOwnerUid: ownerUid,
        code: cleanCode,
        discountPercent: percent,
      })
      setCode('')
      setDiscountPercent('10')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function handleToggleActive(promoId, active) {
    setError('')
    try {
      await setPromoActive(promoId, active)
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleDelete(promoId) {
    setError('')
    try {
      await deletePromo(promoId)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section>
      <h3 className="section-title">Promotions</h3>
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
            onChange={(e) => setCode(e.target.value)}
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
            onChange={(e) => setDiscountPercent(e.target.value)}
          />

          {error && (
            <p className="field-error" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="btn" disabled={busy}>
            {busy ? 'Adding…' : 'Add promo'}
          </button>
        </form>
      </div>
    </section>
  )
}

export default PromoManager