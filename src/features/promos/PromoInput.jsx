// Feature: Promotions
// Owner: 2412833
import { useState } from 'react'
import { usePromos } from './usePromos.js'
import PromoList from './PromoList.jsx'

function PromoInput({ vendorIds, appliedPromo, onApply }) {
  const { promos } = usePromos()
  const [inputCode, setInputCode] = useState('')
  const [error, setError] = useState('')

  const availablePromos = promos.filter((p) => vendorIds.includes(p.vendorId))

  function handleApplyCode(e) {
    e.preventDefault()
    const clean = inputCode.trim().toUpperCase()
    const match = availablePromos.find((p) => p.code === clean)
    if (!match) {
      setError('Promo code is not valid for the shop in your cart.')
      return
    }
    setError('')
    onApply(match)
    setInputCode('')
  }

  function handlePickPromo(promo) {
    setError('')
    onApply(appliedPromo?.id === promo.id ? null : promo)
  }

  return (
    <div className="card" style={{ marginTop: '1rem' }}>
      <h3>Promo code</h3>

      {appliedPromo ? (
        <div className="row">
          <p className="cart-name">
            Applied <span className="tag">{appliedPromo.code}</span> ({appliedPromo.discountPercent}
            % off {appliedPromo.vendorName})
          </p>
          <button type="button" className="link danger" onClick={() => onApply(null)}>
            Remove
          </button>
        </div>
      ) : (
        <form className="order-actions" onSubmit={handleApplyCode}>
          <input
            value={inputCode}
            onChange={(e) => setInputCode(e.target.value)}
            placeholder="Enter promo code (e.g. MCD10)"
          />
          <button type="submit" className="btn btn-small">
            Apply
          </button>
        </form>
      )}

      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}

      {availablePromos.length > 0 && (
        <div style={{ marginTop: '0.75rem' }}>
          <p className="muted">Available for your cart:</p>
          <PromoList
            promos={availablePromos}
            onSelect={handlePickPromo}
            selectedCode={appliedPromo?.code}
          />
        </div>
      )}
    </div>
  )
}

export default PromoInput