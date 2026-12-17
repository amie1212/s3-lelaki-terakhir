// Feature: ratings · 2417045
// Owner: 2417045
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore'
import { db } from '../../firebase.js'

export const MAX_COMMENT = 500

function reviewsCol(vendorId) {
  return collection(db, 'vendors', vendorId, 'reviews')
}

function reviewDoc(vendorId, uid) {
  return doc(db, 'vendors', vendorId, 'reviews', uid)
}

// Read: live list of one vendor's reviews, newest first. Returns unsubscribe.
export function subscribeToReviews(vendorId, onData, onError) {
  return onSnapshot(
    reviewsCol(vendorId),
    (snapshot) => {
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
      list.sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0))
      onData(list)
    },
    onError,
  )
}

// Create: save a user's first review at vendors/{vendorId}/reviews/{uid}.
export function createReview(vendorId, { studentUid, studentName, rating, comment = '' }) {
  const stars = Number(rating)
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
    throw new Error('Please choose a star rating from 1 to 5.')
  }
  return setDoc(reviewDoc(vendorId, studentUid), {
    studentUid,
    studentName: studentName.trim() || 'Student',
    rating: stars,
    comment: comment.trim().slice(0, MAX_COMMENT),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
}

// Update: edit the user's existing review without overwriting createdAt.
export function updateReview(vendorId, studentUid, { studentName, rating, comment = '' }) {
  const stars = Number(rating)
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
    throw new Error('Please choose a star rating from 1 to 5.')
  }
  return updateDoc(reviewDoc(vendorId, studentUid), {
    studentName: studentName.trim() || 'Student',
    rating: stars,
    comment: comment.trim().slice(0, MAX_COMMENT),
    updatedAt: serverTimestamp(),
  })
}

// Delete: permanently remove the user's own review.
export function deleteReview(vendorId, studentUid) {
  return deleteDoc(reviewDoc(vendorId, studentUid))
}

export function getAverageRating(reviews) {
  if (!reviews || reviews.length === 0) return 0
  const sum = reviews.reduce((total, r) => total + Number(r.rating || 0), 0)
  return Math.round((sum / reviews.length) * 10) / 10
}

export function formatReviewDate(ts) {
  return ts?.toDate ? ts.toDate().toLocaleDateString('en-MY') : 'just now'
}
