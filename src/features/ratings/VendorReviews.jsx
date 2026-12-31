// Feature: ratings · 2417045
// Owner: 2417045

import { useEffect, useState } from 'react'
import { useAuth } from '../../hooks/useAuth.js'
import { useMyOrders } from '../../hooks/useMyOrders.js'
import { useRatings } from './useRatings.js'
import { useRatingTags } from './useRatingTags.js'
import {
  MAX_COMMENT,
  createReview,
  deleteReview,
  formatReviewDate,
  updateReview,
} from './ratings.js'
import RatingStars from './RatingStars.jsx'

function ReviewForm({ vendorId, user, profile, existing, tags, onWriteError }) {
  const [rating, setRating] = useState(existing?.rating ?? 0)
  const [comment, setComment] = useState(existing?.comment ?? '')
  const [error, setError] = useState('')

  const studentName =
    profile?.name || user.displayName || user.email?.split('@')[0] || 'Student'

  function handleAddTag(tag) {
    setComment((prev) => {
      const trimmed = prev.trim()
      if (trimmed.toLowerCase().includes(tag.toLowerCase())) return prev
      const next = trimmed ? `${trimmed}, ${tag}` : tag
      return next.slice(0, MAX_COMMENT)
    })
  }

  // Offline writes wait in Firestore's local queue until reconnect, so do not
  // await: onSnapshot updates the list immediately with a "Waiting to send" note.
  function handleSubmit(e) {
    e.preventDefault()
    if (rating < 1 || rating > 5) {
      setError('Please select a star rating (1–5) before submitting.')
      return
    }
    setError('')
    onWriteError('')
    const write = existing
      ? updateReview(vendorId, user.uid, { studentName, rating, comment })
      : createReview(vendorId, { studentUid: user.uid, studentName, rating, comment })
    write.catch((err) => onWriteError(err?.message || err?.code || 'Could not save review.'))
  }

  function handleDelete() {
    if (!window.confirm('Delete your review for this shop?')) return
    setError('')
    onWriteError('')
    deleteReview(vendorId, user.uid).catch((err) =>
      onWriteError(err?.message || err?.code || 'Could not delete review.'),
    )
  }

  return (
    <form className="card form review-form" onSubmit={handleSubmit}>
      <h3>{existing ? 'Edit your review' : 'Leave a rating'}</h3>
      <RatingStars
        value={rating}
        onChange={(stars) => {
          setRating(stars)
          setError('')
        }}
      />
      <label htmlFor="review-comment">Review (optional)</label>
      {tags.length > 0 && (
        <div className="rating-tags" aria-label="Quick review tags">
          {tags.map((tag) => (
            <button
              key={tag}
              type="button"
              className="tag-chip"
              onClick={() => handleAddTag(tag)}
            >
              + {tag}
            </button>
          ))}
        </div>
      )}
      <textarea
        id="review-comment"
        rows={3}
        maxLength={MAX_COMMENT}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Share your experience with this shop (optional)…"
      />
      {error && <p className="field-error" role="alert">{error}</p>}
      <div className="review-form-actions">
        <button type="submit" className="btn btn-small" disabled={rating < 1}>
          {existing ? 'Update' : 'Submit'}
        </button>
        {existing && (
          <button type="button" className="link danger" onClick={handleDelete}>
            Delete
          </button>
        )}
      </div>
    </form>
  )
}

function VendorReviews({ vendor }) {
  const { user, profile } = useAuth()
  const { orders } = useMyOrders()
  const { reviews, average, count, fromCache, loading, error } = useRatings(vendor.id)
  const tags = useRatingTags()
  const [writeError, setWriteError] = useState('')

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

      {fromCache && <p className="cache-note">Saved copy from your last visit.</p>}

      {writeError && (
        <p className="field-error" role="alert">
          {writeError}
        </p>
      )}

      {canReview ? (
        <ReviewForm
          key={formKey}
          vendorId={vendor.id}
          user={user}
          profile={profile}
          existing={myReview}
          tags={tags}
          onWriteError={setWriteError}
        />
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
              {review.pending && <p className="pending-note">Waiting to send</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default VendorReviews