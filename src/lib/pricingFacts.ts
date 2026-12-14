/**
 * Public price facts for /pricing, built only from class-prices.ts.
 * One source for the visible price table, the visible FAQ, the FAQ/Offer JSON-LD and /llms.txt,
 * so search engines and AI answers quote the same numbers parents see.
 */
import {
  CLASS_SUBJECTS,
  ENROLLMENT_FEE,
  GRADE_BANDS,
  ONE_ON_ONE_SESSION_VALUE,
  PAYMENT_PLANS,
  SECOND_PAYMENT_DAY,
  classSchedule,
  formatUsd,
  monthlyPrice,
  type ClassSubject,
  type GradeBand,
} from '@/config/class-prices'

export const FULL_DIAGNOSTIC_PRICE = 49

export const SUBJECT_HUB_PATH: Readonly<Record<ClassSubject, string>> = {
  math: '/academic/math',
  english: '/academic/english',
}

export interface PriceRow {
  subject: ClassSubject
  subjectLabel: string
  band: GradeBand
  bandLabel: string
  core: number
  /** null when there is no Advanced level for this band (elementary). */
  advanced: number | null
  schedule: string
}

export const PRICE_ROWS: ReadonlyArray<PriceRow> = CLASS_SUBJECTS.flatMap(({ id: subject, label: subjectLabel }) =>
  GRADE_BANDS.map(({ id: band, label: bandLabel }) => ({
    subject,
    subjectLabel,
    band,
    bandLabel,
    core: monthlyPrice(subject, band, 'core') ?? 0,
    advanced: monthlyPrice(subject, band, 'advanced'),
    schedule: classSchedule(band, subject).text,
  })),
)

const ALL_PRICES = PRICE_ROWS.flatMap((row) => (row.advanced === null ? [row.core] : [row.core, row.advanced]))
export const LOWEST_MONTHLY = Math.min(...ALL_PRICES)
export const HIGHEST_MONTHLY = Math.max(...ALL_PRICES)

function priceText(row: PriceRow): string {
  if (row.advanced === null || row.advanced === row.core) return formatUsd(row.core)
  return `${formatUsd(row.core)} (Core) or ${formatUsd(row.advanced)} (Advanced)`
}

/** "Grades 3–5" style label from a band label like "Elementary 3–5". */
function gradesOf(row: PriceRow): string {
  return `Grades ${row.bandLabel.replace(/^\D+/, '')}`
}

function priceSummary(): string {
  return GRADE_BANDS.map(({ id }) => {
    const rows = PRICE_ROWS.filter((row) => row.band === id)
    const parts = rows.map((row) => `${row.subjectLabel} ${priceText(row)}`)
    return `${gradesOf(rows[0])}: ${parts.join('; ')}`
  }).join('. ')
}

/** "Grades 3–5 $295; Grades 6–8 $349 (Core) or $359 (Advanced); …" for one subject. */
export function subjectPriceSummary(subject: ClassSubject): string {
  return PRICE_ROWS.filter((row) => row.subject === subject)
    .map((row) => `${gradesOf(row)} ${priceText(row)}`)
    .join('; ')
}

const upfrontPlans = PAYMENT_PLANS.filter((plan) => plan.paidUpfront)
const splitPlan = PAYMENT_PLANS.find((plan) => !plan.paidUpfront)

export interface PricingFaq {
  question: string
  answer: string
}

/** Visible on /pricing and used for its FAQPage JSON-LD (the two must match). */
export const PRICING_FAQS: ReadonlyArray<PricingFaq> = [
  {
    question: 'How much do GrowWise Math and English classes cost?',
    answer: `Live small-group classes cost ${formatUsd(LOWEST_MONTHLY)} to ${formatUsd(HIGHEST_MONTHLY)} a month, depending on subject, grade and level. ${priceSummary()}.`,
  },
  {
    question: 'Do online classes cost the same as in-person classes in Dublin, CA?',
    answer: 'Yes. Live online classes and in-person classes at the Dublin, CA center are the same price.',
  },
  {
    question: 'Is there an enrollment fee?',
    answer: `There is a one-time ${formatUsd(ENROLLMENT_FEE)} enrollment fee. It is waived when you pay a ${upfrontPlans.map((plan) => plan.months).join(', ').replace(/, (\d+)$/, ' or $1')}-month term upfront.`,
  },
  {
    question: 'What do I get for paying upfront?',
    answer: `The monthly price stays the same. Paying upfront waives the ${formatUsd(ENROLLMENT_FEE)} enrollment fee and adds one-hour one-on-one sessions with the teacher (${formatUsd(ONE_ON_ONE_SESSION_VALUE)} value each): ${upfrontPlans.map((plan) => `${plan.oneOnOneSessions} for ${plan.months} months`).join(', ')}.`,
  },
  ...(splitPlan
    ? [
        {
          question: 'Can I pay in two payments?',
          answer: `Yes, for a ${splitPlan.months}-month term: half plus the ${formatUsd(ENROLLMENT_FEE)} enrollment fee at sign-up, and the second half ${SECOND_PAYMENT_DAY} days later. This plan does not include one-on-one sessions.`,
        },
      ]
    : []),
  {
    question: 'How much does the assessment cost?',
    answer: `The 40-minute assessment is free and sets your child's level. A deeper 60-minute Full Diagnostic is ${formatUsd(FULL_DIAGNOSTIC_PRICE)}.`,
  },
  {
    question: 'How do payments and refunds work?',
    answer: 'Payment is by bank transfer (ACH) only. There are no refunds and no proration, and nothing renews automatically.',
  },
]

/** Lines for /llms.txt (plain text). */
export function llmsTuitionLines(siteUrl: string): string[] {
  return [
    `- [Tuition and class prices](${siteUrl}/pricing) — public monthly prices for live small-group Math and English classes, Grades 3–12. Same price online and in person in Dublin, CA.`,
    `- Monthly prices: ${priceSummary()}.`,
    `- One-time ${formatUsd(ENROLLMENT_FEE)} enrollment fee, waived when a term is paid upfront. Paying upfront also adds one-hour one-on-one sessions (${upfrontPlans.map((plan) => `${plan.oneOnOneSessions} for ${plan.months} months`).join(', ')}). The monthly price is the same for every term length.`,
    `- The 40-minute assessment is free; the 60-minute Full Diagnostic is ${formatUsd(FULL_DIAGNOSTIC_PRICE)}.`,
  ]
}
