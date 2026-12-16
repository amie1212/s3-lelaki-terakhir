// Feature: Promotions
// Owner: 2412833
import { useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../../hooks/useAuth.js'
import { Loading } from '../../components/Status.jsx'
import { CheckIcon } from '../../components/Icons.jsx'
import { usePromos } from './usePromos.js'
import PromoList from './PromoList.jsx'

function PromosPage() {
  const { role } = useAuth()
  const { promos, loading, error } = usePromos()
  const [selected, setSelected] = useState(null)

  function handleSelect(promo) {
    setSelected(promo)
    navigator.clipboard?.writeText(promo.code).catch(() => {})
  }

  return (
    <section>
      <div className="section-header">
        <div>
          <h2 className="section-title">Promotions</h2>
          <p className="muted">Tap any code to copy it for checkout.</p>
        </div>
        {role === 'vendor' && (
          <Link to="/dashboard" className="btn btn-small">
            Manage my promos
          </Link>
        )}
      </div>

      {selected && (
        <div className="promo-banner" role="status">
          <p className="cart-name">
            <CheckIcon size={15} /> Code <strong>{selected.code}</strong> ({selected.discountPercent}
            % off) copied for {selected.vendorName}!
          </p>
          <p className="muted">
            Paste it at checkout or{' '}
            <Link to={`/vendor/${selected.vendorId}`}>browse {selected.vendorName}</Link>.
          </p>
        </div>
      )}

      {loading && <Loading />}
      {error && <p className="field-error">{error}</p>}
      {!loading && !error && (
        <PromoList promos={promos} onSelect={handleSelect} selectedCode={selected?.code} />
      )}
    </section>
  )
}

export default PromosPage
