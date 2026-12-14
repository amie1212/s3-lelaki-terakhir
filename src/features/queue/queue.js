// Feature: queue estimator · 2417175
// Owner: 2417175
//
// What the user can do: see "about N minutes" before ordering, instead of
// walking to the shop and queueing to find out.
// Data:  vendors/{vendorId}.prepMinutes   (minutes one order takes)
//        vendors/{vendorId}.queueOpen      (orders the shop has not finished)
//        vendors/{vendorId}.queueUpdatedAt (when the vendor last synced)
// Rule:  firestore.rules — only that shop's vendor may write these fields;
//        every signed-in student may read them with the shop document.

export const DEFAULT_PREP_MINUTES = 8
export const MAX_PREP_MINUTES = 60

// One order takes prepMinutes to cook, and queueOpen orders are ahead of you.
// A shop with nobody waiting still needs prepMinutes to cook your food.
export function estimateWait(prepMinutes, queueOpen) {
  const minutes = Number(prepMinutes)
  if (!Number.isFinite(minutes) || minutes < 1) return null
  const ahead = Math.max(0, Math.floor(Number(queueOpen) || 0))
  return {
    ordersAhead: ahead,
    minutes: ahead === 0 ? Math.round(minutes) : Math.round(ahead * minutes),
  }
}

export function queueHeadline(estimate, isOpen) {
  if (!isOpen) return 'Closed'
  if (!estimate) return 'Wait time not set'
  return `About ${estimate.minutes} minutes`
}

export function queueShortLabel(estimate, isOpen) {
  if (!isOpen) return 'Closed'
  if (!estimate) return 'Wait unknown'
  return `~${estimate.minutes} min`
}

export function queueDetail(estimate, prepMinutes) {
  if (!estimate) return 'The shop has not set a cooking time yet.'
  const prep = Number(prepMinutes) || DEFAULT_PREP_MINUTES
  const one = `${Math.round(prep)} min per order`
  if (estimate.ordersAhead === 0) return `Nobody is waiting · ${one}`
  return `${estimate.ordersAhead} ${estimate.ordersAhead === 1 ? 'order' : 'orders'} ahead · ${one}`
}

export function formatUpdated(ms) {
  if (!ms) return 'not synced yet'
  return new Date(ms).toLocaleTimeString('en-MY', { hour: '2-digit', minute: '2-digit' })
}
