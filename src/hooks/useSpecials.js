import { useEffect, useState } from 'react'
import { subscribeToMenu } from '../services/vendors.js'

// Menus live in a subcollection, so one live listener per vendor menu is merged here.
// The key is a string so the effect only re-subscribes when ids or names really change.
export function useSpecials(vendors) {
  const [specials, setSpecials] = useState([])
  const key = JSON.stringify(vendors.map((vendor) => [vendor.id, vendor.name]))

  useEffect(() => {
    const pairs = JSON.parse(key)
    if (pairs.length === 0) return
    const byVendor = new Map()
    const stops = pairs.map(([vendorId, vendorName]) =>
      subscribeToMenu(
        vendorId,
        (menu) => {
          byVendor.set(
            vendorId,
            menu
              .filter((item) => item.special && item.available !== false)
              .map((item) => ({ ...item, vendorId, vendorName })),
          )
          setSpecials([...byVendor.values()].flat())
        },
        () => {},
      ),
    )
    return () => stops.forEach((stop) => stop())
  }, [key])

  return { specials: vendors.length === 0 ? [] : specials }
}
