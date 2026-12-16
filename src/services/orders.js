import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore'
import { db } from '../firebase.js'
import { calculateDiscount } from '../features/promos/promos.js'

export const STATUSES = ['Received', 'Preparing', 'Ready', 'Collected']

// One order per vendor in the cart, all in a single batch.
export async function placeOrders(user, cart, details, promo = null) {
  if (cart.some((line) => !line.item.vendorId)) {
    throw new Error('Your cart has items from an older version. Remove them and add them again.')
  }

  const byVendor = new Map()
  for (const line of cart) {
    const lines = byVendor.get(line.item.vendorId) ?? []
    byVendor.set(line.item.vendorId, [...lines, line])
  }

  const batch = writeBatch(db)
  for (const [vendorId, lines] of byVendor) {
  const ref = doc(collection(db, 'orders')) // new document, auto id
  const subtotal = lines.reduce((sum, { item, qty }) => sum + item.price * qty, 0)
  const promoApplies = promo && promo.vendorId === vendorId
  const discount = promoApplies ? calculateDiscount(subtotal, promo.discountPercent) : 0
  const orderTotal = Math.round((subtotal - discount) * 100) / 100
  batch.set(ref, {
    studentUid: user.uid,
    studentName: details.name,
    mahallah: details.mahallah,
    pickupTime: details.pickupTime,
    vendorId,
    vendorName: lines[0].item.vendorName,
    vendorOwnerUid: lines[0].item.vendorOwnerUid ?? null,
    items: lines.map(({ item, qty }) => ({
      itemId: item.id,
      name: item.name,
      price: item.price,
      qty,
    })),
    promoCode: promoApplies ? promo.code : null,
    discount,
    total: orderTotal,
    status: 'Received',
    createdAt: serverTimestamp(),
  })
}
  await batch.commit()
}

export function subscribeToMyOrders(uid, onData, onError) {
  const q = query(collection(db, 'orders'), where('studentUid', '==', uid))
  return onSnapshot(
    q,
    (snapshot) => {
      const orders = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
      // newest first; sorted here because where() + orderBy() on another field needs an index
      orders.sort(
        (a, b) =>
          (b.createdAt?.toMillis?.() ?? Date.now()) - (a.createdAt?.toMillis?.() ?? Date.now()),
      )
      onData(orders)
    },
    onError,
  )
}

export function subscribeToVendorOrders(ownerUid, onData, onError) {
  const q = query(collection(db, 'orders'), where('vendorOwnerUid', '==', ownerUid))
  return onSnapshot(
    q,
    (s) => onData(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError,
  )
}

export const updateOrderStatus = (orderId, status) =>
  updateDoc(doc(db, 'orders', orderId), { status })

// Update: change ONE field. The other fields of the order stay as they are.
export function changePickupTime(orderId, pickupTime) {
  return updateDoc(doc(db, 'orders', orderId), { pickupTime })
}

// Delete: remove the whole document.
export function cancelOrder(orderId) {
  return deleteDoc(doc(db, 'orders', orderId))
}
