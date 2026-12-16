// Feature: Promotions
// Owner: 2412833
import { CheckIcon, TagIcon } from '../../components/Icons.jsx'

function PromoList({ promos, onSelect, selectedId, selectedCode }) {
  if (promos.length === 0) {
    return (
      <div className="card empty-state">
        <div className="empty-state-icon">
          <TagIcon size={22} />
        </div>
        <h3>No active promo codes right now</h3>
        <p className="muted">Check back later for campus shop discounts.</p>
      </div>
    )
  }

  return (
    <ul className="order-list">
      {promos.map((promo) => {
        const isSelected = selectedId ? selectedId === promo.id : selectedCode === promo.code
        return (
          <li key={promo.id} className={`promo-card${isSelected ? ' selected' : ''}`}>
            <div className="stack-sm">
              <div>
                <span className="promo-code-chip">
                  <TagIcon size={13} />
                  {promo.code}
                </span>
              </div>
              <p className="cart-name tabular">
                {promo.discountPercent}% off &middot; {promo.vendorName}
              </p>
            </div>
            {onSelect && (
              <button
                type="button"
                className={`btn btn-small${isSelected ? ' btn-soft' : ''}`}
                onClick={() => onSelect(promo)}
              >
                {isSelected ? (
                  <>
                    <CheckIcon size={14} />
                    Applied
                  </>
                ) : (
                  'Use code'
                )}
              </button>
            )}
          </li>
        )
      })}
    </ul>
  )
}

export default PromoList
