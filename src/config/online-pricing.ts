import { ONLINE_SCIENCE_ENABLED, ONLINE_SCIENCE_SUBJECTS } from '@/data/online-science-courses'

export const ONLINE_ONLY_SWITCH = false
export const ONLINE_ONLY_SWITCH_DATE = '[OPEN: confirm online-only transition date]'

export type GradeBandId = 'elementary' | 'middle' | 'high-school'
export type PlanLane = 'core' | 'advanced'

export const ONLINE_CATALOG_CONFIG = {
  currency: 'USD',
  termMonths: 3,
  weeklyClassMinutes: 90,
  onlineOfferingEnabled: true,
  checkoutEnabled: false,
  trialEligibilityEnforcementEnabled: false,
  subjectSkus: {
    math: 'academic-math',
    english: 'academic-english',
    chemistry: 'academic-chemistry',
    physics: 'academic-physics',
  },
  classFormat: '[OPEN: confirm small group or 1:1]',
  markets: '[OPEN: confirm countries served]',
  studentSupportDetails: '[OPEN: define student support included in middle and high school plans]',
  bands: [
    {
      id: 'elementary',
      label: 'Elementary',
      grades: 'Grades 3–5',
      subjects: ['Math', 'English'],
      trial: 197,
      core: 327,
      advanced: null,
      includes: ['Live class', 'Gap lessons', 'Reteach', 'Parent dashboard', 'Monthly progress report'],
    },
    {
      id: 'middle',
      label: 'Middle school',
      grades: 'Grades 6–8',
      subjects: ['Math', 'English'],
      trial: 207,
      core: 347,
      advanced: 397,
      includes: ['Everything in Elementary', 'Student support'],
    },
    {
      id: 'high-school',
      label: 'High school',
      grades: 'Grades 9–12',
      subjects: ['Math', 'English', ...ONLINE_SCIENCE_SUBJECTS],
      trial: 237,
      core: 387,
      advanced: 437,
      includes: ['Live class', 'Gap lessons', 'Reteach', 'Parent dashboard', 'Monthly assessment', 'Student support'],
    },
  ] satisfies Array<{
    id: GradeBandId
    label: string
    grades: string
    subjects: string[]
    trial: number
    core: number
    advanced: number | null
    includes: string[]
  }>,
  trialEligibility: 'Once per student, per subject SKU',
  faqs: [
    {
      question: 'How does the three-month term work?',
      answer: 'The listed monthly price is per subject on a three-month term. The four-week trial is a one-time purchase for one student and one subject.',
    },
    {
      question: 'What happens during the four-week trial?',
      answer: 'The four-week trial includes the weekly live class and a trial report that lists the gap lessons your child should work on next. Student support is not included.',
    },
    {
      question: 'How do I know which subject and level to choose?',
      answer: 'A parent completes the assessment, then a GrowWise teacher confirms the recommended subject, level, available schedule, and price before enrollment.',
    },
    ...(ONLINE_SCIENCE_ENABLED ? [
      {
        question: 'Are Chemistry and Physics classes online?',
        answer: 'Online science classes use simulations. Hands-on labs remain with the student’s school.',
      }
    ] : []),
    {
      question: 'What currency are the prices in?',
      answer: 'All prices are in US dollars.',
    },
  ],
} as const

export type OnlineGradeBand = (typeof ONLINE_CATALOG_CONFIG.bands)[number]

export function formatOnlinePrice(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: ONLINE_CATALOG_CONFIG.currency,
    maximumFractionDigits: 0,
  }).format(amount)
}
