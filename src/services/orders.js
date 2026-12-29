import {
  collection,
  deleteDoc,
  doc,
  getDoc,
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
export async function placeOrders(user, cart, details, promo = null, { offline = false } = {}) {
  if (cart.some((line) => !line.item.vendorId)) {
    throw new Error('Your cart has items from an older version. Remove them and add them again.')
  }

  const byVendor = new Map()
  for (const line of cart) {
    const lines = byVendor.get(line.item.vendorId) ?? []
    byVendor.set(line.item.vendorId, [...lines, line])
  }

  // Offline path: skip live getDoc checks and do not await batch.commit(),
  // so Firestore queues the write locally and CartPage does not freeze.
  if (offline) {
    const batch = writeBatch(db)
    for (const [vendorId, lines] of byVendor) {
      for (const { item } of lines) {
        const price = Number(item.price)
        if (!Number.isFinite(price) || price <= 0) {
          throw new Error(`"${item.name}" has no valid price right now.`)
        }
      }
      const ref = doc(collection(db, 'orders'))
      const subtotal = lines.reduce((sum, { item, qty }) => sum + Number(item.price) * qty, 0)
      const appliedPromo = promo && promo.vendorId === vendorId ? promo : null
      const discount = appliedPromo
        ? calculateDiscount(subtotal, appliedPromo.discountPercent)
        : 0
      const orderTotal = Math.round((subtotal - discount) * 100) / 100
      if (orderTotal <= 0) {
        throw new Error('Order total must be more than RM 0.')
      }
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
          price: Number(item.price),
          qty,
        })),
        promoCode: appliedPromo ? appliedPromo.code : null,
        discount,
        total: orderTotal,
        status: 'Received',
        createdAt: serverTimestamp(),
      })
    }
    return batch.commit()
  }

  // Live validation: read the current vendor and menu docs so a stale cart
  // cannot order from a removed shop, a closed shop, or a sold-out item.
  const batch = writeBatch(db)
  for (const [vendorId, lines] of byVendor) {
    const vendorSnap = await getDoc(doc(db, 'vendors', vendorId))
    if (!vendorSnap.exists()) {
      throw new Error('That shop is no longer available.')
    }
    const vendor = vendorSnap.data()
    if (vendor.approved !== true) {
      throw new Error('That shop is no longer available.')
    }
    if (vendor.isOpen === false) {
      throw new Error(`${vendor.name || 'That shop'} is closed right now.`)
    }

    const resolvedLines = await Promise.all(
      lines.map(async (line) => {
        const itemSnap = await getDoc(doc(db, 'vendors', vendorId, 'menu', line.item.id))
        if (!itemSnap.exists()) {
          throw new Error(`"${line.item.name}" is no longer on the menu.`)
        }
        const liveItem = itemSnap.data()
        if (liveItem.available === false) {
          throw new Error(`"${liveItem.name || line.item.name}" is sold out right now.`)
        }
        const price = Number(liveItem.price)
        if (!Number.isFinite(price) || price <= 0) {
          throw new Error(`"${liveItem.name || line.item.name}" has no valid price right now.`)
        }
        return { ...line, item: { ...line.item, ...liveItem, price } }
      }),
    )

    const ref = doc(collection(db, 'orders')) // new document, auto id
    const subtotal = resolvedLines.reduce((sum, { item, qty }) => sum + item.price * qty, 0)

    // Live-validate the promo so a stale/inactive code cannot be applied.
    let livePromo = null
    if (promo && promo.vendorId === vendorId) {
      const promoSnap = await getDoc(doc(db, 'promos', promo.id))
      if (!promoSnap.exists()) {
        throw new Error(`Promo code "${promo.code}" is no longer active.`)
      }
      livePromo = promoSnap.data()
      if (livePromo.active !== true || livePromo.vendorId !== vendorId) {
        throw new Error(`Promo code "${promo.code}" is no longer active.`)
      }
    }

    const discount = livePromo ? calculateDiscount(subtotal, livePromo.discountPercent) : 0
    const orderTotal = Math.round((subtotal - discount) * 100) / 100
    if (orderTotal <= 0) {
      throw new Error('Order total must be more than RM 0.')
    }
    batch.set(ref, {
      studentUid: user.uid,
      studentName: details.name,
      mahallah: details.mahallah,
      pickupTime: details.pickupTime,
      vendorId,
      vendorName: vendor.name,
      vendorOwnerUid: vendor.ownerUid ?? null,
      items: resolvedLines.map(({ item, qty }) => ({
        itemId: item.id,
        name: item.name,
        price: item.price,
        qty,
      })),
      promoCode: livePromo ? livePromo.code : null,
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
    { includeMetadataChanges: true },
    (snapshot) => {
      const orders = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        pending: d.metadata.hasPendingWrites,
      }))
      // newest first; sorted here because where() + orderBy() on another field needs an index
      orders.sort(
        (a, b) =>
          (b.createdAt?.toMillis?.() ?? Date.now()) - (a.createdAt?.toMillis?.() ?? Date.now()),
      )
      onData(orders, snapshot.metadata.fromCache)
    },
    onError,
  )
}

export function subscribeToVendorOrders(ownerUid, onData, onError) {
  const q = query(collection(db, 'orders'), where('vendorOwnerUid', '==', ownerUid))
  return onSnapshot(
    q,
    { includeMetadataChanges: true },
    (s) =>
      onData(
        s.docs.map((d) => ({
          id: d.id,
          ...d.data(),
          pending: d.metadata.hasPendingWrites,
        })),
        s.metadata.fromCache,
      ),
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
