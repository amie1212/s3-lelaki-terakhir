import { useEffect, useState } from 'react'
import { subscribeToVendor, subscribeToMenu } from '../services/vendors.js'

// One vendor plus its menu, both live. Key-tagged state so a vendor change
// resets cleanly and live queueOpen/isOpen updates never resubscribe the menu.
export function useVendor(vendorId) {
  const [vendorState, setVendorState] = useState({ id: null, vendor: undefined, error: null })
  const [menuState, setMenuState] = useState({ id: null, menu: [], error: null })

  useEffect(() => {
    if (!vendorId) return undefined
    const stopVendor = subscribeToVendor(
      vendorId,
      (vendor) => setVendorState({ id: vendorId, vendor, error: null }),
      (err) => setVendorState({ id: vendorId, vendor: undefined, error: err.message }),
    )
    return stopVendor
  }, [vendorId])

  const vendorLoaded = vendorState.id === vendorId
  const vendor = vendorLoaded ? vendorState.vendor : undefined
  const vendorError = vendorLoaded ? vendorState.error : null
  const hasVendor = Boolean(vendor)

  // Only listen to the menu once we know the vendor exists. Depending on
  // hasVendor (not the vendor object) keeps live isOpen/queueOpen updates
  // from tearing down and re-adding this listener.
  useEffect(() => {
    if (!vendorId || !hasVendor) return undefined
    const stopMenu = subscribeToMenu(
      vendorId,
      (menu) => setMenuState({ id: vendorId, menu, error: null }),
      (err) => setMenuState({ id: vendorId, menu: [], error: err.message }),
    )
    return stopMenu
  }, [vendorId, hasVendor])

  const menu = menuState.id === vendorId && hasVendor ? menuState.menu : []
  const error =
    vendorError || (menuState.id === vendorId && hasVendor ? menuState.error : null)
  const loading = Boolean(vendorId) && !vendorLoaded

  return { vendor, menu, loading, error }
}
