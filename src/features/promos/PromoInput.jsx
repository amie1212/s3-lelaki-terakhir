// Feature: Promotions
// Owner: 2412833
import { useState } from 'react'
import { TagIcon } from '../../components/Icons.jsx'
import PromoList from './PromoList.jsx'

function PromoInput({ availablePromos = [], loadError = null, appliedPromo, onApply }) {
  const [inputCode, setInputCode] = useState('')
  const [error, setError] = useState('')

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
    <div className="card">
      <h3>Promo code</h3>

      {appliedPromo ? (
        <div className="row mt-sm">
          <div className="row">
            <span className="promo-code-chip">
              <TagIcon size={13} />
              {appliedPromo.code}
            </span>
            <p className="cart-name tabular">
              {appliedPromo.discountPercent}% off {appliedPromo.vendorName}
            </p>
          </div>
          <button type="button" className="link danger" onClick={() => onApply(null)}>
            Remove
          </button>
        </div>
      ) : (
        <form className="promo-form" onSubmit={handleApplyCode}>
          <input
            value={inputCode}
            onChange={(e) => setInputCode(e.target.value)}
            placeholder="Enter promo code (e.g. MCD10)"
            aria-label="Promo code"
          />
          <button type="submit" className="btn btn-small">
            Apply
          </button>
        </form>
      )}

      {(error || loadError) && (
        <p className="field-error" role="alert">
          {error || loadError}
        </p>
      )}

      {availablePromos.length > 0 && (
        <div className="mt-md stack-sm">
          <p className="muted">Available for your cart:</p>
          <PromoList
            promos={availablePromos}
            onSelect={handlePickPromo}
            selectedId={appliedPromo?.id}
            selectedCode={appliedPromo?.code}
          />
        </div>
      )}
    </div>
  )
}

export default PromoInput
