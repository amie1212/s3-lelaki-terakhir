// Feature: favourites · 2416229
// Owner: 2416229
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore'
import { db } from '../../firebase.js'

function favouritesCol(uid) {
  return collection(db, 'users', uid, 'favourites')
}

// Listen to the signed-in user's saved items in real time.
export function subscribeToFavourites(uid, onData, onError) {
  return onSnapshot(
    favouritesCol(uid),
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
      items.sort(
        (a, b) =>
          (b.savedAt?.toMillis?.() ?? 0) - (a.savedAt?.toMillis?.() ?? 0),
      )
      onData(items)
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

// Build a cart-ready item from a saved favourite, using live vendor owner info when available.
export function toCartItem(fav, liveVendor) {
  return {
    id: fav.id,
    name: fav.name,
    description: fav.description ?? '',
    price: Number(fav.price),
    category: fav.category ?? '',
    photoUrl: fav.photoUrl ?? null,
    available: true,
    vendorId: fav.vendorId,
    vendorName: liveVendor?.name ?? fav.vendorName ?? 'Campus shop',
    vendorOwnerUid: liveVendor?.ownerUid ?? fav.vendorOwnerUid ?? null,
  }
}
