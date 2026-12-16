// Feature: queue estimator · 2417175
// Owner: 2417175
import { ClockIcon } from '../../components/Icons.jsx'
import { formatUpdated, queueDetail, queueHeadline } from './queue.js'
import { useQueueEstimate } from './useQueueEstimate.js'

// The full estimate on the shop page: number, why, and when it was synced.
function QueuePanel({ vendor }) {
  const { estimate, updatedAt } = useQueueEstimate(vendor)
  const closed = !vendor.isOpen
  const headline = queueHeadline(estimate, vendor.isOpen)
  const number = closed || !estimate ? '—' : estimate.minutes

  return (
    <section className="card queue-panel" aria-live="polite">
      <div className="queue-main">
        <div>
          <span className="tag tag-accent">
            <ClockIcon size={13} />
            Queue estimator
          </span>
          <h3>{headline}</h3>
          <p className="muted">{queueDetail(estimate, vendor.prepMinutes)}</p>
        </div>
        <div className={`queue-number${closed ? ' closed' : ''}`} aria-hidden="true">
          <strong>{number}</strong>
          <span>{closed ? 'closed' : 'min'}</span>
        </div>
      </div>

      <p className="muted queue-meta">
        {updatedAt
          ? `Synced ${formatUpdated(updatedAt)} · the shop updates this as it accepts orders`
          : 'Not synced by the shop yet · the estimate uses the default cooking time'}
      </p>
    </section>
  )
}

export default QueuePanel
