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

/** Representative grade sent to the assessment form for each band (existing contract). */
export function gradeForBand(bandId: GradeBandId): string {
  if (bandId === 'elementary') return 'Grade 3'
  if (bandId === 'middle') return 'Grade 6'
  return 'Grade 9'
}

/** Inquiry URL for a grade band + package CTA. */
export function pricingInquiryHref(locale: string, bandId: GradeBandId, packageLabel: string): string {
  const params = new URLSearchParams({
    grade: gradeForBand(bandId),
    package: packageLabel,
    utm_source: 'pricing',
    utm_medium: 'website',
    utm_campaign: 'online_catalog',
  })
  return `${publicPath('/book-assessment', locale)}?${params.toString()}`
}
