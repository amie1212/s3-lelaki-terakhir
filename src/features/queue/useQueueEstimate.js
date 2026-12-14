// Feature: queue estimator · 2417175
// Owner: 2417175
import { DEFAULT_PREP_MINUTES, estimateWait } from './queue.js'

// The shop document is the only source: prepMinutes and queueOpen are public
// fields on vendors/{id}, kept up to date by that shop's dashboard. Shops
// seeded before the feature existed fall back to the default cooking time.
export function useQueueEstimate(vendor) {
  const estimate = vendor
    ? estimateWait(
        vendor.prepMinutes ?? DEFAULT_PREP_MINUTES,
        vendor.queueOpen ?? 0,
      )
    : null

  return {
    estimate,
    updatedAt: vendor?.queueUpdatedAt?.toMillis?.() ?? null,
  }
}
