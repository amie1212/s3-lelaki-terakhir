// Feature: ratings · 2417045
// Owner: 2417045
import { useEffect, useState } from 'react'
import { useAuth } from '../../hooks/useAuth.js'
import { useMyOrders } from '../../hooks/useMyOrders.js'
import { useRatings } from './useRatings.js'
import {
  MAX_COMMENT,
  createReview,
  deleteReview,
  formatReviewDate,
  updateReview,
} from './ratings.js'
import RatingStars from './RatingStars.jsx'

function ReviewForm({ vendorId, user, profile, existing }) {
  const [rating, setRating] = useState(existing?.rating ?? 0)
  const [comment, setComment] = useState(existing?.comment ?? '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const studentName =
    profile?.name || user.displayName || user.email?.split('@')[0] || 'Student'

  async function handleSubmit(e) {
    e.preventDefault()
    if (busy) return
    if (rating < 1 || rating > 5) {
      setError('Please select a star rating (1–5) before submitting.')
      return
    }
    setError('')
    setBusy(true)
    try {
      if (existing) {
        await updateReview(vendorId, user.uid, { studentName, rating, comment })
      } else {
        await createReview(vendorId, { studentUid: user.uid, studentName, rating, comment })
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete() {
    if (busy || !window.confirm('Delete your review for this shop?')) return
    setError('')
    setBusy(true)
    try {
      await deleteReview(vendorId, user.uid)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <form className="card form review-form" onSubmit={handleSubmit}>
      <h3>{existing ? 'Edit your review' : 'Leave a rating'}</h3>
      <RatingStars
        value={rating}
        disabled={busy}
        onChange={(stars) => {
          setRating(stars)
          setError('')
        }}
      />
      <label htmlFor="review-comment">Review (optional)</label>
      <textarea
        id="review-comment"
        rows={3}
        maxLength={MAX_COMMENT}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Share your experience with this shop (optional)…"
        disabled={busy}
      />
      {error && <p className="field-error" role="alert">{error}</p>}
      <div className="review-form-actions">
        <button type="submit" className="btn btn-small" disabled={busy || rating < 1}>
          {busy ? 'Saving…' : existing ? 'Update' : 'Submit'}
        </button>
        {existing && (
          <button type="button" className="link danger" onClick={handleDelete} disabled={busy}>
            Delete
          </button>
        )}
      </div>
    </form>
  )
}

// Public ratings & reviews section rendered directly below the menu on VendorPage.
function VendorReviews({ vendor }) {
  const { user, profile } = useAuth()
  const { orders } = useMyOrders()
  const { reviews, average, count, loading, error } = useRatings(vendor.id)

  useEffect(() => {
    if (window.location.hash === '#reviews') {
      document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [vendor.id])

  const isOwner = Boolean(user && vendor.ownerUid === user.uid)
  const hasCollected = Boolean(
    user && orders.some((o) => o.vendorId === vendor.id && o.status === 'Collected'),
  )
  const myReview = user ? (reviews.find((r) => r.id === user.uid) ?? null) : null
  const canReview = Boolean(user && !isOwner && (hasCollected || myReview))
  const formKey = myReview
    ? `${myReview.id}-${myReview.rating}-${myReview.comment ?? ''}`
    : `new-${vendor.id}`

  return (
    <section id="reviews" className="reviews-section">
      <h2 className="section-title">Ratings &amp; reviews</h2>

      <div className="card rating-summary">
        {count > 0 ? (
          <>
            <strong className="rating-avg">{average.toFixed(1)}</strong>
            <RatingStars value={average} />
            <span className="muted">
              · {count} {count === 1 ? 'review' : 'reviews'}
            </span>
          </>
        ) : (
          <>
            <RatingStars value={0} />
            <span className="muted">No reviews yet</span>
          </>
        )}
      </div>

      {canReview ? (
        <ReviewForm key={formKey} vendorId={vendor.id} user={user} profile={profile} existing={myReview} />
      ) : (
        !isOwner && <p className="muted">Complete an order from this shop to leave a rating.</p>
      )}

      {loading && <p className="muted">Loading reviews…</p>}
      {error && <p className="field-error" role="alert">Could not load reviews: {error}</p>}

      {reviews.length > 0 && (
        <ul className="review-list">
          {reviews.map((review) => (
            <li key={review.id} className="card">
              <div className="row">
                <strong>{review.studentName || 'Student'}</strong>
                <span className="muted">{formatReviewDate(review.updatedAt ?? review.createdAt)}</span>
              </div>
              <RatingStars value={review.rating} />
              {review.comment && <p className="review-comment">{review.comment}</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default VendorReviews
