import { Link, useParams } from 'react-router'
import { useVendor } from '../hooks/useVendor.js'
import { useAuth } from '../hooks/useAuth.js'
import MenuList from '../components/MenuList.jsx'
import QueuePanel from '../features/queue/QueuePanel.jsx'
import { Loading, ErrorMessage } from '../components/Status.jsx'
// Feature: ratings · 2417045
import VendorReviews from '../features/ratings/VendorReviews.jsx'

function VendorPage() {
  const { id } = useParams()
  const { vendor, menu, loading, error } = useVendor(id)
  const { user } = useAuth()

  if (loading) return <Loading />
  if (error) return <ErrorMessage message={error} onRetry={() => window.location.reload()} />
  if (!vendor) {
    return (
      <p>
        Vendor not found. <Link to="/">Back to vendors</Link>
      </p>
    )
  }

  // Each cart line must know its vendor, so orders can be split per vendor.
  const items = menu.map((item) => ({
    ...item,
    vendorName: vendor.name,
    vendorOwnerUid: vendor.ownerUid ?? null,
  }))

  const isOwner = user && vendor.ownerUid === user.uid
  const shopClosed = !vendor.isOpen

  return (
    <section>
      <p>
        <Link to="/">← All vendors</Link>
      </p>
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ marginBottom: '0.25rem' }}>{vendor.name}</h2>
        <p className="muted">
          {vendor.location} · {vendor.openHours}
        </p>
        <span className={vendor.isOpen ? 'status open' : 'status closed'}>
          {vendor.isOpen ? 'Open now' : 'Closed'}
        </span>
        {isOwner && (
          <p className="muted" style={{ marginTop: '0.5rem' }}>
            This is your shop. <Link to="/dashboard">Open the dashboard</Link>
          </p>
        )}
      </div>
      <QueuePanel vendor={vendor} />
      <h2 className="section-title">Menu</h2>
      {shopClosed && (
        <p className="muted">
          This shop is closed right now. You can browse the menu, and ordering reopens when the
          shop opens.
        </p>
      )}
      <MenuList items={items} shopClosed={shopClosed} />
      {/* Feature: ratings · 2417045 */}
      <VendorReviews vendor={vendor} />
    </section>
  )
}

export default VendorPage
