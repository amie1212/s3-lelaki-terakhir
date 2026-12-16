import { CheckIcon } from './Icons.jsx'

const STEPS = ['Received', 'Preparing', 'Ready', 'Collected']

function OrderStatus({ status }) {
  const index = STEPS.indexOf(status)
  return (
    <ol className="status-steps" aria-label={`Status: ${status}`}>
      {STEPS.map((step, i) => {
        const isDone = i <= index
        const isCurrent = i === index
        const cls = [isDone ? 'done' : '', isCurrent ? 'current' : ''].filter(Boolean).join(' ')
        return (
          <li key={step} className={cls} aria-current={isCurrent ? 'step' : undefined}>
            <span className="step-node" aria-hidden="true">
              {isDone ? <CheckIcon size={13} /> : i + 1}
            </span>
            <span className="step-label">{step}</span>
          </li>
        )
      })}
    </ol>
  )
}

export default OrderStatus
