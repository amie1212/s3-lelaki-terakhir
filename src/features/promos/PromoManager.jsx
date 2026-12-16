// Feature: Promotions
// Owner: 2412833
import { useState } from 'react'
import { TagIcon, TrashIcon } from '../../components/Icons.jsx'
import { usePromos } from './usePromos.js'
import { createPromo, deletePromo, setPromoActive } from './promos.js'

function PromoManager({ vendor, ownerUid }) {
  const { promos, loading, error: loadError } = usePromos(vendor.id)
  const [code, setCode] = useState('')
  const [discountPercent, setDiscountPercent] = useState('10')
  const [error, setError] = useState('')

  async function handleCreate(e) {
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
      <div className="section-header">
        <h3 className="section-title">Promotions</h3>
        <span className="section-count">
          {promos.length} {promos.length === 1 ? 'code' : 'codes'}
        </span>
      </div>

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
                    <span className="promo-code-chip">
                      <TagIcon size={13} />
                      {promo.code}
                    </span>
                    <p className="muted tabular mt-sm">{promo.discountPercent}% off</p>
                  </div>
                  <label className="toggle-switch">
                    <input
                      type="checkbox"
                      className="toggle-input"
                      checked={Boolean(promo.active)}
                      onChange={(e) => handleToggleActive(promo.id, e.target.checked)}
                    />
                    <span className="toggle-track" aria-hidden="true" />
                    <span>Active</span>
                  </label>
                  <button
                    type="button"
                    className="link danger"
                    onClick={() => handleDelete(promo.id)}
                  >
                    <TrashIcon size={14} />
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
          <button type="submit" className="btn">
            Add promo
          </button>
        </form>
      </div>
    </section>
  )
}

export default PromoManager
