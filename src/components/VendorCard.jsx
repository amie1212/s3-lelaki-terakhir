import { Link } from 'react-router'
import QueueBadge from '../features/queue/QueueBadge.jsx'
import { getAvatarTone } from '../utils/avatarTone.js'
import { ArrowRightIcon, ClockIcon, MapPinIcon } from './Icons.jsx'

function VendorCard({ vendor }) {
  const tone = getAvatarTone(vendor.id || vendor.name)

  return (
    <Link to={`/vendor/${vendor.id}`} className="card vendor-card">
      <div className={`thumb ${tone}`} aria-hidden="true">
        {vendor.name.charAt(0).toUpperCase()}
      </div>
      <div className="vendor-card-body">
        <div className="vendor-card-top">
          <h3>{vendor.name}</h3>
          <ArrowRightIcon size={16} className="vendor-card-arrow" />
        </div>
        <div className="vendor-meta">
          <p className="meta-line">
            <MapPinIcon size={14} />
            <span>{vendor.location}</span>
          </p>
          <p className="meta-line">
            <ClockIcon size={14} />
            <span>{vendor.openHours}</span>
          </p>
        </div>
        <div className="vendor-card-footer">
          <span className={vendor.isOpen ? 'status open' : 'status closed'}>
            {vendor.isOpen ? 'Open now' : 'Closed'}
          </span>
          <QueueBadge vendor={vendor} />
        </div>
      </div>
    </Link>
  )
}

export default VendorCard
