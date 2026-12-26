// Feature: queue estimator · 2417175
// Owner: 2417175
import { formatUpdated, queueDetail, queueHeadline } from './queue.js'
import { useQueueEstimate } from './useQueueEstimate.js'
import { useQueueTips } from './useQueueTips.js'

// The full estimate on the shop page: number, why, and when it was synced.
function QueuePanel({ vendor }) {
  const { estimate, updatedAt } = useQueueEstimate(vendor)
  const tips = useQueueTips()
  const closed = !vendor.isOpen
  const headline = queueHeadline(estimate, vendor.isOpen)
  const number = closed || !estimate ? '—' : estimate.minutes

  return (
    <section className="card queue-panel" aria-live="polite">
      <div className="queue-main">
        <div>
          <span className="tag">Queue estimator</span>
          <h3>{headline}</h3>
          <p className="muted">{queueDetail(estimate, vendor.prepMinutes)}</p>
        </div>
        <div className={`queue-number${closed ? ' closed' : ''}`} aria-hidden="true">
          <strong>{number}</strong>
          <span>{closed ? 'closed' : 'min'}</span>
        </div>
      </div>

      {vendor.fromCache && <p className="cache-note">Saved copy from your last visit.</p>}
      {vendor.pending && (
        <p className="pending-note" role="status">
          Waiting to send
        </p>
      )}

      <p className="muted queue-meta">
        {updatedAt
          ? `Synced ${formatUpdated(updatedAt)} · the shop updates this as it accepts orders`
          : 'Not synced by the shop yet · the estimate uses the default cooking time'}
      </p>

      {tips.length > 0 && (
        <ul className="muted" style={{ margin: '0.25rem 0 0', paddingLeft: '1.2rem' }}>
          {tips.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default QueuePanel
