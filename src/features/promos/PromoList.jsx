// Feature: Promotions
// Owner: 2412833
function PromoList({ promos, onSelect, selectedCode }) {
  if (promos.length === 0) {
    return <p className="muted">No active promo codes right now.</p>
  }

  return (
    <ul className="order-list">
      {promos.map((promo) => (
        <li key={promo.id} className="card row">
          <div>
            <span className="tag">{promo.code}</span>
            <p className="cart-name">
              {promo.discountPercent}% off · {promo.vendorName}
            </p>
          </div>
          {onSelect && (
            <button
              type="button"
              className={`btn btn-small${selectedCode === promo.code ? ' btn-outline' : ''}`}
              onClick={() => onSelect(promo)}
            >
              {selectedCode === promo.code ? 'Applied' : 'Use code'}
            </button>
          )}
        </li>
      ))}
    </ul>
  )
}

export default PromoList