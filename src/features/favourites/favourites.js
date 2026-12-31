// Feature: favourites · 2416229
// Owner: 2416229
// Reviewed and fixed by 2417175: reorder now checks the live menu and shop.
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore'
import { db } from '../../firebase.js'

function favouritesCol(uid) {
  return collection(db, 'users', uid, 'favourites')
}

// Listen to the signed-in user's saved items in real time.
// includeMetadataChanges: run again when a queued offline write reaches the server.
export function subscribeToFavourites(uid, onData, onError) {
  return onSnapshot(
    favouritesCol(uid),
    { includeMetadataChanges: true },
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        pending: d.metadata.hasPendingWrites,
      }))
      items.sort(
        (a, b) =>
          (b.savedAt?.toMillis?.() ?? Date.now()) -
          (a.savedAt?.toMillis?.() ?? Date.now()),
      )
      onData({ items, fromCache: snapshot.metadata.fromCache })
    },
    onError,
  )
}

// Save one menu item under users/{uid}/favourites/{itemId}.
export function saveFavourite(uid, item) {
  const ref = doc(db, 'users', uid, 'favourites', item.id)
  return setDoc(ref, {
    name: item.name,
    description: item.description ?? '',
    price: Number(item.price),
    category: item.category ?? '',
    photoUrl: item.photoUrl ?? null,
    vendorId: item.vendorId,
    vendorName: item.vendorName ?? '',
    vendorOwnerUid: item.vendorOwnerUid ?? null,
    savedAt: serverTimestamp(),
  })
}

export function removeFavourite(uid, itemId) {
  return deleteDoc(doc(db, 'users', uid, 'favourites', itemId))
}

// Read the current menu document. A saved favourite keeps the old name, price
// and availability forever, so reorder must not trust those saved values.
export async function getLiveMenuItem(fav) {
  if (!fav?.vendorId || !fav?.id) return null
  const snap = await getDoc(doc(db, 'vendors', fav.vendorId, 'menu', fav.id))
  return snap.exists() ? { id: snap.id, vendorId: fav.vendorId, ...snap.data() } : null
}

// Build a cart-ready item from a saved favourite, using the live menu item and
// live vendor (name, owner, availability) when they are available.
export function toCartItem(fav, liveVendor, liveItem = fav) {
  return {
    id: fav.id,
    name: liveItem.name ?? fav.name,
    description: liveItem.description ?? fav.description ?? '',
    price: Number(liveItem.price ?? fav.price),
    category: liveItem.category ?? fav.category ?? '',
    photoUrl: liveItem.photoUrl ?? fav.photoUrl ?? null,
    available: liveItem.available !== false,
    vendorId: fav.vendorId,
    vendorName: liveVendor?.name ?? fav.vendorName ?? 'Campus shop',
    vendorOwnerUid: liveVendor?.ownerUid ?? fav.vendorOwnerUid ?? null,
  }
}
