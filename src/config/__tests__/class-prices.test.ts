import { describe, expect, it } from '@jest/globals'
import {
  classSchedule,
  formatUsd,
  monthlyPrice,
  paymentPlan,
  planTotals,
  type ClassLevel,
  type ClassSubject,
  type GradeBand,
  type PaymentPlanId,
} from '@/config/class-prices'

/** Copied by hand from the GGW-53 price sheet, "Price list" tab. Do not derive from the config. */
const SHEET_PRICES: ReadonlyArray<[ClassSubject, GradeBand, ClassLevel, number | null]> = [
  ['math', 'elementary', 'core', 295],
  ['math', 'elementary', 'advanced', null],
  ['math', 'middle', 'core', 349],
  ['math', 'middle', 'advanced', 359],
  ['math', 'high', 'core', 449],
  ['math', 'high', 'advanced', 459],
  ['english', 'elementary', 'core', 295],
  ['english', 'elementary', 'advanced', null],
  ['english', 'middle', 'core', 325],
  ['english', 'middle', 'advanced', 325],
  ['english', 'high', 'core', 325],
  ['english', 'high', 'advanced', 325],
]

describe('monthly prices match the GGW-53 sheet', () => {
  it.each(SHEET_PRICES)('%s · %s · %s = %p', (subject, band, level, expected) => {
    expect(monthlyPrice(subject, band, level)).toBe(expected)
  })

  it('stays inside the sheet range of $295–$459', () => {
    const prices = SHEET_PRICES.map(([s, b, l]) => monthlyPrice(s, b, l)).filter((p): p is number => p !== null)
    expect(Math.min(...prices)).toBe(295)
    expect(Math.max(...prices)).toBe(459)
  })
})

describe('plan totals ("Payment options" tab: $85 sessions, $99 fee, 45-day split)', () => {
  const cases: ReadonlyArray<{
    monthly: number
    plan: PaymentPlanId
    tuition: number
    totalValue: number
    included: number
    today: number
    later: number
  }> = [
    { monthly: 349, plan: '9-upfront', tuition: 3141, totalValue: 3495, included: 354, today: 3141, later: 0 },
    { monthly: 349, plan: '6-upfront', tuition: 2094, totalValue: 2363, included: 269, today: 2094, later: 0 },
    { monthly: 449, plan: '3-upfront', tuition: 1347, totalValue: 1531, included: 184, today: 1347, later: 0 },
    { monthly: 295, plan: '3-split', tuition: 885, totalValue: 885, included: 0, today: 541.5, later: 442.5 },
    { monthly: 325, plan: '3-split', tuition: 975, totalValue: 975, included: 0, today: 586.5, later: 487.5 },
  ]

  it.each(cases)('$monthly/month on $plan', ({ monthly, plan, tuition, totalValue, included, today, later }) => {
    const totals = planTotals(monthly, paymentPlan(plan))
    expect(totals).toMatchObject({ tuition, totalValue, includedValue: included, dueToday: today, dueLater: later })
  })

  it('two payments add up to the tuition plus the $99 fee', () => {
    const totals = planTotals(459, paymentPlan('3-split'))
    expect(totals.dueToday + totals.dueLater).toBe(459 * 3 + 99)
  })
})

describe('schedules', () => {
  it.each([
    ['elementary', 'math', 8, 8],
    ['elementary', 'english', 8, 8],
    ['middle', 'math', 4, 10],
    ['high', 'math', 4, 10],
    ['middle', 'english', 4, 8],
    ['high', 'english', 4, 8],
  ] as const)('%s %s: %i classes, %i hours a month', (band, subject, classes, hours) => {
    expect(classSchedule(band, subject)).toMatchObject({ classesPerMonth: classes, hoursPerMonth: hours })
  })
})

describe('formatUsd', () => {
  it.each([
    [3141, '$3,141'],
    [442.5, '$442.50'],
    [0, '$0'],
  ])('%p → %s', (amount, text) => {
    expect(formatUsd(amount)).toBe(text)
  })
})
