// Small components for the loading and error states of fetched data.
export function Loading() {
  return <p className="muted" role="status">Loading menus…</p>
}

export function ErrorMessage({ message, onRetry, prefix = 'Could not load data' }) {
  return (
    <div className="card error" role="alert">
      <p>{prefix ? `${prefix}: ${message}` : message}</p>
      {onRetry && (
        <button className="btn" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  )
}
