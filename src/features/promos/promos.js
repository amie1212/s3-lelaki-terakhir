// Feature: Promotions
// Owner: 2412833
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore'
import { db } from '../../firebase.js'

const promosRef = collection(db, 'promos')

// Live subscription to promos.
// includeMetadataChanges: run again when a queued offline write reaches the server.
export function subscribeToPromos(vendorId, onData, onError) {
  const q = vendorId
    ? query(promosRef, where('vendorId', '==', vendorId))
    : query(promosRef, where('active', '==', true))

  return onSnapshot(
    q,
    { includeMetadataChanges: true },
    (snapshot) => {
      const promos = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        pending: d.metadata.hasPendingWrites,
      }))
      onData({ promos, fromCache: snapshot.metadata.fromCache })
    },
    onError,
  )
}

// Create: allow vendor to add their new promo code to their shop. 
export function createPromo({ vendorId, vendorName, vendorOwnerUid, code, discountPercent }) {
  return addDoc(promosRef, {
    vendorId,
    vendorName,
    vendorOwnerUid,
    code: code.trim().toUpperCase(),
    discountPercent: Number(discountPercent),
    active: true,
    createdAt: serverTimestamp(),
  })
}

// Update: vendor pauses or resumes a promo without deleting it.
export function setPromoActive(promoId, active) {
  return updateDoc(doc(db, 'promos', promoId), { active })
}

// Delete: vendor permanently removes a promo.
export function deletePromo(promoId) {
  return deleteDoc(doc(db, 'promos', promoId))
}

// Pure helper: calculates discount amount (in RM) for a subtotal.
export function calculateDiscount(subtotal, discountPercent) {
  const raw = subtotal * (discountPercent / 100)
  return Math.round(raw * 100) / 100
}