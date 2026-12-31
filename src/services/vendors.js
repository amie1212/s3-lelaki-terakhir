import {
  Timestamp,
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore'
import { db } from '../firebase.js'

const list = (snapshot) =>
  snapshot.docs.map((d) => ({
    id: d.id,
    ...d.data(),
    fromCache: snapshot.metadata.fromCache,
    pending: d.metadata.hasPendingWrites,
  }))

// Queue data lives on the shop document; the feature code is in
// src/features/queue/. These two writers are the only way it changes.
const SEED_PREP_MINUTES = 8

export const setPrepMinutes = (vendorId, prepMinutes) =>
  updateDoc(doc(db, 'vendors', vendorId), { prepMinutes, queueUpdatedAt: serverTimestamp() })

export const setQueueOpen = (vendorId, queueOpen) =>
  updateDoc(doc(db, 'vendors', vendorId), { queueOpen, queueUpdatedAt: serverTimestamp() })

// Students only see approved stalls (and the rules only allow that query).
export function subscribeToVendors(onData, onError) {
  const q = query(collection(db, 'vendors'), where('approved', '==', true))
  return onSnapshot(q, { includeMetadataChanges: true }, (s) => onData(list(s)), onError)
}

export function subscribeToVendor(vendorId, onData, onError) {
  return onSnapshot(
    doc(db, 'vendors', vendorId),
    { includeMetadataChanges: true },
    (snap) =>
      onData(
        snap.exists()
          ? {
              id: snap.id,
              ...snap.data(),
              fromCache: snap.metadata.fromCache,
              pending: snap.metadata.hasPendingWrites,
            }
          : null,
      ),
    onError,
  )
}

// Menus are a subcollection: vendors/{vendorId}/menu/{itemId}
export function subscribeToMenu(vendorId, onData, onError) {
  return onSnapshot(
    collection(db, 'vendors', vendorId, 'menu'),
    { includeMetadataChanges: true },
    (snapshot) =>
      onData(
        snapshot.docs.map((d) => ({
          id: d.id,
          vendorId,
          ...d.data(),
          fromCache: snapshot.metadata.fromCache,
          pending: d.metadata.hasPendingWrites,
        })),
      ),
    onError,
  )
}

export function subscribeToMyVendor(uid, onData, onError) {
  const q = query(collection(db, 'vendors'), where('ownerUid', '==', uid))
  return onSnapshot(q, { includeMetadataChanges: true }, (s) => onData(list(s)[0] ?? null), onError)
}

export function subscribeToPendingVendors(onData, onError) {
  const q = query(collection(db, 'vendors'), where('approved', '==', false))
  return onSnapshot(q, (s) => onData(list(s)), onError)
}

export function applyAsVendor(user, { name, location, openHours }) {
  return addDoc(collection(db, 'vendors'), {
    name,
    location,
    openHours,
    isOpen: false,
    approved: false,
    ownerUid: user.uid,
    prepMinutes: SEED_PREP_MINUTES,
    queueOpen: 0,
    createdAt: serverTimestamp(),
  })
}

// Approve the stall AND make its owner a vendor: both or neither.
export async function approveVendor(vendor) {
  const batch = writeBatch(db)
  batch.update(doc(db, 'vendors', vendor.id), { approved: true })
  if (vendor.ownerUid) {
    const ownerSnap = await getDoc(doc(db, 'users', vendor.ownerUid))
    // Never demote an admin who happens to own this shop.
    if (ownerSnap.exists() && ownerSnap.data().role !== 'admin') {
      batch.update(doc(db, 'users', vendor.ownerUid), { role: 'vendor' })
    }
  }
  await batch.commit()
}

export const setVendorOpen = (vendorId, isOpen) =>
  updateDoc(doc(db, 'vendors', vendorId), { isOpen })

export async function addMenuItem(vendorId, item) {
  const ref = doc(collection(db, 'vendors', vendorId, 'menu'))
  await setDoc(ref, { ...item, photoUrl: item.photoUrl || null, available: true })
}

export const setItemAvailable = (vendorId, itemId, available) =>
  updateDoc(doc(db, 'vendors', vendorId, 'menu', itemId), { available })

export const deleteMenuItem = (vendorId, itemId) =>
  deleteDoc(doc(db, 'vendors', vendorId, 'menu', itemId))

// Today's special ends at 22:00 unless a vendor sets another time.
function endOfToday() {
  const end = new Date()
  end.setHours(22, 0, 0, 0)
  return Timestamp.fromDate(end)
}

// One-off: copy public/api/vendors.json into Firestore. A batch writes all or nothing.
export async function seedDemoData(vendors) {
  const batch = writeBatch(db)
  for (const { menu, id, ...vendor } of vendors) {
    const existing = await getDoc(doc(db, 'vendors', id))
    if (existing.exists()) {
      // Preserve live ownership and shop state so re-seeding never un-owns a
      // shop or wipes queueUpdatedAt; merge keeps other live fields intact.
      const current = existing.data()
      batch.set(
        doc(db, 'vendors', id),
        {
          ...vendor,
          approved: current.approved ?? true,
          ownerUid: current.ownerUid ?? null,
          isOpen: current.isOpen ?? vendor.isOpen,
          prepMinutes: current.prepMinutes ?? vendor.prepMinutes ?? SEED_PREP_MINUTES,
          queueOpen: current.queueOpen ?? vendor.queueOpen ?? 0,
        },
        { merge: true },
      )
    } else {
      // Seeded shops are approved demo shops that nobody owns yet.
      batch.set(doc(db, 'vendors', id), {
        ...vendor,
        approved: true,
        ownerUid: null,
        prepMinutes: vendor.prepMinutes ?? SEED_PREP_MINUTES,
        queueOpen: vendor.queueOpen ?? 0,
      })
    }
    for (const { id: itemId, ...item } of menu) {
      const payload = item.special ? { ...item, specialEndsAt: endOfToday() } : item
      batch.set(doc(db, 'vendors', id, 'menu', itemId), payload)
    }
  }
  await batch.commit()
}
