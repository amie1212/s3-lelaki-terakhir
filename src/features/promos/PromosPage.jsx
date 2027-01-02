// Feature: Promotions
// Owner: 2412833
import { useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../../hooks/useAuth.js'
import { usePromos } from './usePromos.js'
import { usePromoTips } from './usePromoTips.js'
import PromoList from './PromoList.jsx'

function PromosPage() {
  const { role } = useAuth()
  const { promos, fromCache, loading, error } = usePromos()
  const tips = usePromoTips()
  const [selected, setSelected] = useState(null)
  const activeSelected = selected ? (promos.find((p) => p.id === selected.id) ?? null) : null

  function handleSelect(promo) {
    setSelected(promo)
    navigator.clipboard?.writeText(promo.code).catch(() => {})
  }

  return (
    <section>
      <div className="row">
        <h2 className="section-title">Promotions</h2>
        {role === 'vendor' && (
          <Link to="/dashboard" className="btn btn-small">
            Manage my promos
          </Link>
        )}
      </div>

      {fromCache && <p className="cache-note">Saved copy from your last visit.</p>}

      {activeSelected && (
        <div className="card" style={{ marginBottom: '1rem' }}>
          <p className="cart-name">
            Code <strong>{activeSelected.code}</strong> ({activeSelected.discountPercent}% off) ready
            for {activeSelected.vendorName}!
          </p>
          <p className="muted">
            Paste it at checkout or{' '}
            <Link to={`/vendor/${activeSelected.vendorId}`}>browse {activeSelected.vendorName}</Link>.
          </p>
        </div>
      )}

      {loading && <p className="muted">Loading promos…</p>}
      {error && <p className="field-error">{error}</p>}
      {!loading && !error && (
        <PromoList
          promos={promos}
          onSelect={handleSelect}
          selectedId={activeSelected?.id}
          selectedCode={activeSelected?.code}
        />
      )}

      {tips.length > 0 && (
        <div className="card" style={{ marginTop: '1rem' }}>
          <h3>Promo tips</h3>
          <ul className="muted" style={{ paddingLeft: '1.25rem', margin: '0.5rem 0 0' }}>
            {tips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}

export default PromosPage