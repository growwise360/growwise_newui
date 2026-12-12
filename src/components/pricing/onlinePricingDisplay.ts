import { ONLINE_CATALOG_CONFIG, type GradeBandId, type PlanLane } from '@/config/online-pricing'
import { publicPath } from '@/lib/publicPath'

/** Package labels sent as the `package` query param to /book-assessment (existing contract — do not rename). */
export const TRIAL_PACKAGE_LABEL = 'Trial month'
export const LANE_PACKAGE_LABELS: Record<PlanLane, string> = { core: 'Core', advanced: 'Advanced' }

export interface RecurringPlan {
  bandId: GradeBandId
  lane: PlanLane
  monthly: number
  termMonths: number
  termTotal: number
}

/** Exact term total for a recurring plan: monthly rate × term length (no discount, no rounding). */
export function termTotal(monthly: number): number {
  return monthly * ONLINE_CATALOG_CONFIG.termMonths
}

/** Every recurring (per-month, per-subject) plan in the catalog, with its computed term total. */
export function getRecurringPlans(): RecurringPlan[] {
  return ONLINE_CATALOG_CONFIG.bands.flatMap((band) => {
    const lanes: Array<{ lane: PlanLane; monthly: number | null }> = [
      { lane: 'core', monthly: band.core },
      { lane: 'advanced', monthly: band.advanced },
    ]
    return lanes.flatMap(({ lane, monthly }) =>
      monthly === null
        ? []
        : [{ bandId: band.id, lane, monthly, termMonths: ONLINE_CATALOG_CONFIG.termMonths, termTotal: termTotal(monthly) }],
    )
  })
}

/**
 * Inquiry URL for a grade band + package CTA. The package names the band (e.g. "Middle school · Core")
 * and no `grade` is sent: a band spans several grades, so the parent picks the real grade on the form.
 */
export function pricingInquiryHref(locale: string, bandId: GradeBandId, packageLabel: string): string {
  const band = ONLINE_CATALOG_CONFIG.bands.find(({ id }) => id === bandId)
  const params = new URLSearchParams({
    package: band ? `${band.label} · ${packageLabel}` : packageLabel,
    utm_source: 'pricing',
    utm_medium: 'website',
    utm_campaign: 'online_catalog',
  })
  return `${publicPath('/book-assessment', locale)}?${params.toString()}`
}
