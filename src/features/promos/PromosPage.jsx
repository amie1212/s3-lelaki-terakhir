// Feature: Promotions
// Owner: 2412833
import { useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../../hooks/useAuth.js'
import { usePromos } from './usePromos.js'
import PromoList from './PromoList.jsx'

function PromosPage() {
  const { role } = useAuth()
  const { promos, loading, error } = usePromos()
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
    </section>
  )
}

export default PromosPage