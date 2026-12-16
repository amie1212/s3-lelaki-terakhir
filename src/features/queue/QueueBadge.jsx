// Feature: queue estimator · 2417175
// Owner: 2417175
import { ClockIcon } from '../../components/Icons.jsx'
import { queueShortLabel } from './queue.js'
import { useQueueEstimate } from './useQueueEstimate.js'

// Shown on the vendor card, so the wait is visible before opening the shop.
// Closed shops already have a "Closed" pill, so the badge stays out of the way.
function QueueBadge({ vendor }) {
  const { estimate } = useQueueEstimate(vendor)
  if (!vendor.isOpen) return null

  return (
    <span className="queue-badge">
      <ClockIcon size={13} />
      {queueShortLabel(estimate, vendor.isOpen)}
    </span>
  )
}

export default QueueBadge
