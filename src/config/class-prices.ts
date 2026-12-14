/**
 * Class prices for /pricing (Grades 3–12, Math and English).
 *
 * Master copy: the GGW-53 price sheet ("Price list" and "Payment options" tabs).
 * When a price changes there, change it here too. Online and in-person classes
 * cost the same (owner decision, 2026-12-13).
 */

export type ClassFormat = 'in-person' | 'online'
export type GradeBand = 'elementary' | 'middle' | 'high'
export type ClassSubject = 'math' | 'english'
export type ClassLevel = 'core' | 'advanced'
export type PaymentPlanId = '3-upfront' | '6-upfront' | '9-upfront' | '3-split'

export const CLASS_FORMATS: ReadonlyArray<{ id: ClassFormat; label: string }> = [
  { id: 'in-person', label: 'In person, Dublin' },
  { id: 'online', label: 'Live online' },
]

export const GRADE_BANDS: ReadonlyArray<{ id: GradeBand; label: string }> = [
  { id: 'elementary', label: 'Elementary 3–5' },
  { id: 'middle', label: 'Middle 6–8' },
  { id: 'high', label: 'High school 9–12' },
]

export const CLASS_SUBJECTS: ReadonlyArray<{ id: ClassSubject; label: string }> = [
  { id: 'math', label: 'Math' },
  { id: 'english', label: 'English' },
]

export const CLASS_LEVELS: ReadonlyArray<{ id: ClassLevel; label: string }> = [
  { id: 'core', label: 'Core' },
  { id: 'advanced', label: 'Advanced' },
]

/** Monthly price in US dollars. `null` = not offered (Advanced starts in middle school). */
export const MONTHLY_PRICES: Readonly<Record<ClassSubject, Record<GradeBand, Record<ClassLevel, number | null>>>> = {
  math: {
    elementary: { core: 295, advanced: null },
    middle: { core: 349, advanced: 359 },
    high: { core: 449, advanced: 459 },
  },
  english: {
    elementary: { core: 295, advanced: null },
    middle: { core: 325, advanced: 325 },
    high: { core: 325, advanced: 325 },
  },
}

/** One-time enrollment fee, waived when the term is paid upfront. */
export const ENROLLMENT_FEE = 99
/** Value of one one-hour one-on-one session with the teacher. */
export const ONE_ON_ONE_SESSION_VALUE = 85
/** Days between the first and second payment on the two-payment plan. */
export const SECOND_PAYMENT_DAY = 45
export const HOMEWORK_SUPPORT_SESSIONS_PER_MONTH = 3

export interface ClassSchedule {
  classesPerMonth: number
  hoursPerMonth: number
  text: string
}

export function classSchedule(band: GradeBand, subject: ClassSubject): ClassSchedule {
  if (band === 'elementary') {
    return { classesPerMonth: 8, hoursPerMonth: 8, text: '8 live classes a month, twice a week, 60 min each (8 hours a month)' }
  }
  if (subject === 'math') {
    return { classesPerMonth: 4, hoursPerMonth: 10, text: '4 live classes a month, once a week, 150 min each (10 hours a month)' }
  }
  return { classesPerMonth: 4, hoursPerMonth: 8, text: '4 live classes a month, once a week, 120 min each (8 hours a month)' }
}

export interface PaymentPlan {
  id: PaymentPlanId
  label: string
  months: number
  paidUpfront: boolean
  oneOnOneSessions: number
}

export const PAYMENT_PLANS: ReadonlyArray<PaymentPlan> = [
  { id: '3-upfront', label: '3 months, pay upfront', months: 3, paidUpfront: true, oneOnOneSessions: 1 },
  { id: '6-upfront', label: '6 months, pay upfront', months: 6, paidUpfront: true, oneOnOneSessions: 2 },
  { id: '9-upfront', label: '9 months, pay upfront, full school year', months: 9, paidUpfront: true, oneOnOneSessions: 3 },
  { id: '3-split', label: '3 months in 2 payments', months: 3, paidUpfront: false, oneOnOneSessions: 0 },
]

export const DEFAULT_PAYMENT_PLAN: PaymentPlanId = '9-upfront'

export function monthlyPrice(subject: ClassSubject, band: GradeBand, level: ClassLevel): number | null {
  return MONTHLY_PRICES[subject][band][level]
}

export function paymentPlan(id: PaymentPlanId): PaymentPlan {
  const plan = PAYMENT_PLANS.find((p) => p.id === id)
  if (!plan) throw new Error(`Unknown payment plan: ${id}`)
  return plan
}

export interface PlanTotals {
  tuition: number
  oneOnOneValue: number
  waivedFee: number
  /** Tuition + one-on-one value + waived fee. */
  totalValue: number
  /** Value included at no extra cost (waived fee + one-on-one time). */
  includedValue: number
  /** Charged on day one. Upfront plans: the whole term. Two payments: half the tuition + the fee. */
  dueToday: number
  /** Charged on day 45 on the two-payment plan; 0 otherwise. */
  dueLater: number
}

export function planTotals(monthly: number, plan: PaymentPlan): PlanTotals {
  const tuition = monthly * plan.months
  const oneOnOneValue = plan.oneOnOneSessions * ONE_ON_ONE_SESSION_VALUE
  const waivedFee = plan.paidUpfront ? ENROLLMENT_FEE : 0
  const half = tuition / 2
  return {
    tuition,
    oneOnOneValue,
    waivedFee,
    totalValue: tuition + oneOnOneValue + waivedFee,
    includedValue: oneOnOneValue + waivedFee,
    dueToday: plan.paidUpfront ? tuition : half + ENROLLMENT_FEE,
    dueLater: plan.paidUpfront ? 0 : half,
  }
}

/** "$3,141" for whole dollars, "$442.50" otherwise. */
export function formatUsd(amount: number): string {
  const whole = Number.isInteger(amount)
  return `$${amount.toLocaleString('en-US', { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2 })}`
}
