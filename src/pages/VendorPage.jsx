import { Link, useParams } from 'react-router'
import { useVendor } from '../hooks/useVendor.js'
import { useAuth } from '../hooks/useAuth.js'
import MenuList from '../components/MenuList.jsx'
import QueuePanel from '../features/queue/QueuePanel.jsx'
import { Loading, ErrorMessage } from '../components/Status.jsx'
import { ArrowLeftIcon, ClockIcon, MapPinIcon } from '../components/Icons.jsx'
import { getAvatarTone } from '../utils/avatarTone.js'

function VendorPage() {
  const { id } = useParams()
  const { vendor, menu, loading, error } = useVendor(id)
  const { user } = useAuth()

  if (loading) return <Loading />
  if (error) return <ErrorMessage message={error} onRetry={() => window.location.reload()} />
  if (!vendor) {
    return (
      <div className="card empty-state">
        <h2>Vendor not found</h2>
        <p className="muted">This shop may have moved or is no longer listed on CampusEats.</p>
        <Link to="/" className="btn btn-small">
          Back to shops
        </Link>
      </div>
    )
  }

  // Each cart line must know its vendor, so orders can be split per vendor.
  const items = menu.map((item) => ({
    ...item,
    vendorName: vendor.name,
    vendorOwnerUid: vendor.ownerUid ?? null,
  }))

  const isOwner = user && vendor.ownerUid === user.uid
  const tone = getAvatarTone(vendor.id || vendor.name)

  return (
    <section>
      <Link to="/" className="back-link">
        <ArrowLeftIcon size={15} />
        All shops
      </Link>

      <div className="card vendor-hero">
        <div className={`thumb thumb-lg ${tone}`} aria-hidden="true">
          {vendor.name.charAt(0).toUpperCase()}
        </div>

        <div className="vendor-hero-info">
          <div className="vendor-hero-title-row">
            <h2>{vendor.name}</h2>
            <span className={vendor.isOpen ? 'status open' : 'status closed'}>
              {vendor.isOpen ? 'Open now' : 'Closed'}
            </span>
          </div>

          <div className="vendor-hero-meta">
            <p className="meta-line">
              <MapPinIcon size={15} />
              <span>{vendor.location}</span>
            </p>
            <p className="meta-line">
              <ClockIcon size={15} />
              <span>{vendor.openHours}</span>
            </p>
          </div>

          {isOwner && (
            <div className="owner-banner">
              <span>This is your shop.</span>
              <Link to="/dashboard" className="btn btn-soft btn-small">
                Open dashboard
              </Link>
            </div>
          )}
        </div>
      </div>

      <QueuePanel vendor={vendor} />

      <div className="section-header">
        <h2 className="section-title">Menu</h2>
      </div>
      <MenuList items={items} />
    </section>
  )
}

export default VendorPage
