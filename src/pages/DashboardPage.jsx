import { Link } from 'react-router'
import { useAuth } from '../hooks/useAuth.js'
import { useSubscription } from '../hooks/useSubscription.js'
import { setVendorOpen, subscribeToMyVendor } from '../services/vendors.js'
import VendorOrders from '../components/VendorOrders.jsx'
import MenuManager from '../components/MenuManager.jsx'
import QueueSettings from '../features/queue/QueueSettings.jsx'
import PromoManager from '../features/promos/PromoManager.jsx'
import { Loading } from '../components/Status.jsx'
import { ClockIcon, MapPinIcon } from '../components/Icons.jsx'

function DashboardPage() {
  const { user } = useAuth()
  const { data: vendor, loading } = useSubscription(subscribeToMyVendor, [user?.uid])

  if (loading) return <Loading />
  if (!vendor) {
    return (
      <div className="card empty-state">
        <h2>No shop linked yet</h2>
        <p className="muted">You do not own a shop yet. Apply to start selling on CampusEats.</p>
        <Link to="/become-vendor" className="btn btn-small">
          Apply to sell food
        </Link>
      </div>
    )
  }

  return (
    <section className="stack-lg">
      <div className="card dash-header-card">
        <div>
          <div className="vendor-hero-title-row">
            <h2>{vendor.name} dashboard</h2>
            <span className={vendor.isOpen ? 'status open' : 'status closed'}>
              {vendor.isOpen ? 'Open now' : 'Closed'}
            </span>
          </div>
          <div className="vendor-hero-meta">
            {vendor.location && (
              <p className="meta-line">
                <MapPinIcon size={14} />
                <span>{vendor.location}</span>
              </p>
            )}
            {vendor.openHours && (
              <p className="meta-line">
                <ClockIcon size={14} />
                <span>{vendor.openHours}</span>
              </p>
            )}
          </div>
        </div>

        <label className="toggle-switch">
          <input
            type="checkbox"
            className="toggle-input"
            checked={Boolean(vendor.isOpen)}
            onChange={(e) => setVendorOpen(vendor.id, e.target.checked)}
          />
          <span className="toggle-track" aria-hidden="true" />
          <span>{vendor.isOpen ? 'Accepting orders' : 'Shop closed'}</span>
        </label>
      </div>

      <VendorOrders ownerUid={user.uid} />
      <QueueSettings vendor={vendor} />
      <PromoManager vendor={vendor} ownerUid={user.uid} />
      <MenuManager vendorId={vendor.id} />
    </section>
  )
}

export default DashboardPage
