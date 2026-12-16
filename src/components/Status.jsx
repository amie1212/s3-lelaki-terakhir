// Small components for the loading and error states of fetched data.
export function Loading() {
  return (
    <div className="skeleton-wrap" role="status" aria-live="polite">
      <span className="sr-only">Loading menus…</span>
      <div className="skeleton-grid" aria-hidden="true">
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className="skeleton-card">
            <div className="skeleton-thumb skeleton-shimmer" />
            <div className="skeleton-lines">
              <div className="skeleton-line w-60 skeleton-shimmer" />
              <div className="skeleton-line w-85 skeleton-shimmer" />
              <div className="skeleton-line w-45 skeleton-shimmer" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function ErrorMessage({ message, onRetry }) {
  return (
    <div className="card error mt-sm mb-md" role="alert">
      <div className="row">
        <div>
          <h3>Something went wrong</h3>
          <p className="muted">Could not load menus: {message}</p>
        </div>
        {onRetry && (
          <button type="button" className="btn btn-small" onClick={onRetry}>
            Try again
          </button>
        )}
      </div>
    </div>
  )
}
