import { Link } from 'react-router'

function NotFoundPage() {
  return (
    <div className="card empty-state">
      <span className="tag tag-accent tabular">404</span>
      <h2>Page not found</h2>
      <p className="muted">The page you are looking for does not exist or has moved.</p>
      <Link to="/" className="btn btn-small">
        Back to Home
      </Link>
    </div>
  )
}

export default NotFoundPage
