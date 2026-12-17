import { useEffect, useState } from 'react'
import { subscribeToMenu } from '../services/vendors.js'

// A special is still live if its explicit end time is in the future, or (with
// no explicit time) if today's 22:00 has not passed yet.
function isLiveSpecial(item) {
  if (item.specialEndsAt?.toMillis) return item.specialEndsAt.toMillis() > Date.now()
  const end = new Date()
  end.setHours(22, 0, 0, 0)
  return end.getTime() > Date.now()
}

// Menus live in a subcollection, so one live listener per vendor menu is merged here.
// The key is a string so the effect only re-subscribes when ids or names really change.
// Closed shops are skipped and expired specials are hidden.
export function useSpecials(vendors) {
  const [specials, setSpecials] = useState([])
  const openVendors = vendors.filter((vendor) => vendor.isOpen !== false)
  const key = JSON.stringify(openVendors.map((vendor) => [vendor.id, vendor.name]))

  useEffect(() => {
    const pairs = JSON.parse(key)
    if (pairs.length === 0) return undefined
    const byVendor = new Map()
    const stops = pairs.map(([vendorId, vendorName]) =>
      subscribeToMenu(
        vendorId,
        (menu) => {
          byVendor.set(
            vendorId,
            menu
              .filter((item) => item.special && item.available !== false && isLiveSpecial(item))
              .map((item) => ({ ...item, vendorId, vendorName })),
          )
          setSpecials([...byVendor.values()].flat())
        },
        () => {},
      ),
    )
    return () => stops.forEach((stop) => stop())
  }, [key])

  return { specials: openVendors.length === 0 ? [] : specials }
}
