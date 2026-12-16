import { useState } from 'react'
import { useSubscription } from '../hooks/useSubscription.js'
import { approveVendor, subscribeToPendingVendors } from '../services/vendors.js'
import { Loading } from '../components/Status.jsx'
import { CheckIcon, MapPinIcon } from '../components/Icons.jsx'

function AdminPage() {
  const { data: pending, loading } = useSubscription(subscribeToPendingVendors, [], [])
  const [message, setMessage] = useState('')

  async function handleApprove(vendor) {
    try {
      await approveVendor(vendor)
      setMessage(`${vendor.name} approved.`)
    } catch (err) {
      setMessage(`Could not approve: ${err.message}`)
    }
  }

  if (loading) return <Loading />

  return (
    <section>
      <div className="section-header">
        <div>
          <h2 className="section-title">Shop applications</h2>
          <p className="muted">Review and approve new campus vendors.</p>
        </div>
        <span className="section-count">
          {pending.length} waiting
        </span>
      </div>

      {message && (
        <p className="status-banner" role="status">
          {message}
        </p>
      )}

      {pending.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-state-icon">
            <CheckIcon size={22} />
          </div>
          <h3>All caught up</h3>
          <p className="muted">No shop applications are waiting for approval.</p>
        </div>
      ) : (
        <ul className="order-list">
          {pending.map((vendor) => (
            <li key={vendor.id} className="card row">
              <div>
                <p className="cart-name">{vendor.name}</p>
                <p className="meta-line">
                  <MapPinIcon size={14} />
                  <span>{vendor.location}</span>
                </p>
              </div>
              <button
                type="button"
                className="btn btn-small"
                onClick={() => handleApprove(vendor)}
              >
                Approve
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default AdminPage
