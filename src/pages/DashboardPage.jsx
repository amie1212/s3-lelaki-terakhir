import { useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../hooks/useAuth.js'
import { useSubscription } from '../hooks/useSubscription.js'
import { setVendorOpen, subscribeToMyVendor } from '../services/vendors.js'
import VendorOrders from '../components/VendorOrders.jsx'
import MenuManager from '../components/MenuManager.jsx'
import QueueSettings from '../features/queue/QueueSettings.jsx'
import PromoManager from '../features/promos/PromoManager.jsx'
import { ErrorMessage, Loading } from '../components/Status.jsx'

function DashboardPage() {
  const { user } = useAuth()
  const { data: vendor, loading, error } = useSubscription(subscribeToMyVendor, [user?.uid])
  const [writeError, setWriteError] = useState('')

  if (loading) return <Loading />
  if (error) return <ErrorMessage message={error} onRetry={() => window.location.reload()} />
  if (!vendor) {
    return (
      <p className="muted">
        You do not own a shop yet. <Link to="/become-vendor">Apply</Link>.
      </p>
    )
  }

  async function handleToggleOpen(e) {
    setWriteError('')
    try {
      await setVendorOpen(vendor.id, e.target.checked)
    } catch (err) {
      setWriteError(err.message)
    }
  }

  return (
    <section>
      <h2 className="section-title">{vendor.name} dashboard</h2>
      <label>
        <input
          type="checkbox"
          checked={Boolean(vendor.isOpen)}
          onChange={handleToggleOpen}
        />{' '}
        Open now
      </label>
      {writeError && (
        <p className="field-error" role="alert">
          {writeError}
        </p>
      )}
      <VendorOrders ownerUid={user.uid} />
      <QueueSettings vendor={vendor} />
      <PromoManager vendor={vendor} ownerUid={user.uid} />
      <MenuManager vendorId={vendor.id} />
    </section>
  )
}

export default DashboardPage
