import { Link } from 'react-router'
import QueueBadge from '../features/queue/QueueBadge.jsx'
// Feature: ratings · 2417045
import RatingBadge from '../features/ratings/RatingBadge.jsx'

function VendorCard({ vendor }) {
  return (
    <Link to={`/vendor/${vendor.id}`} className="card vendor-card">
      {/* Feature: ratings · 2417045 */}
      <RatingBadge vendorId={vendor.id} />
      {/* --- */}
      <div className="thumb" aria-hidden="true">{vendor.name.charAt(0)}</div>
      <div>
        <h3>{vendor.name}</h3>
        <p className="muted">{vendor.location}</p>
        <p className="muted">Open: {vendor.openHours}</p>
        <span className={vendor.isOpen ? 'status open' : 'status closed'}>
          {vendor.isOpen ? 'Open now' : 'Closed'}
        </span>
        <QueueBadge vendor={vendor} />
      </div>
    </Link>
  )
}

export default VendorCard
