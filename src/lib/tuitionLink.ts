/**
 * "See tuition" link for one child (assessment confirmation email, assessment thank-you page).
 *
 * Built only from subject and grade: never put a parent's name, email or phone in it.
 * Prices come from class-prices.ts (Core price for the band), never typed by hand.
 */
import { formatUsd, monthlyPrice, type ClassSubject, type GradeBand } from '@/config/class-prices'

export interface TuitionLink {
  /** Path + query, e.g. "/pricing?subject=math&band=high". Prefix with the site URL for emails. */
  path: string
  /** Button text, e.g. "See tuition for Math, Grade 10 →". */
  label: string
  /** One line above the button. */
  priceLine: string
}

const BAND_GRADES: Readonly<Record<GradeBand, string>> = {
  elementary: 'Grades 3–5',
  middle: 'Grades 6–8',
  high: 'Grades 9–12',
}

const SUBJECT_LABEL: Readonly<Record<ClassSubject, string>> = { math: 'Math', english: 'English' }

export const LEVEL_NOTE = "Your child's level is set at the assessment."

/** "Grade 4" / "4" → 4; anything outside Grades 3–12 → null. */
export function gradeNumber(grade: string): number | null {
  const match = /(\d{1,2})/.exec(grade)
  if (!match) return null
  const n = Number(match[1])
  return n >= 3 && n <= 12 ? n : null
}

export function gradeBandFor(grade: number): GradeBand {
  if (grade <= 5) return 'elementary'
  if (grade <= 8) return 'middle'
  return 'high'
}

/** Form subject → class subjects on /pricing. "Both" → Math and English; others (SAT, coding…) → none. */
export function classSubjectsFor(subject: string): ClassSubject[] {
  const s = subject.trim().toLowerCase()
  if (s === 'math') return ['math']
  if (s === 'english') return ['english']
  if (s === 'both') return ['math', 'english']
  return []
}

function corePrice(subject: ClassSubject, band: GradeBand): string {
  return formatUsd(monthlyPrice(subject, band, 'core') ?? 0)
}

/** The personalised tuition link, or null when the subject or grade is not on /pricing. */
export function tuitionLinkFor(subject: string, grade: string): TuitionLink | null {
  const n = gradeNumber(grade)
  const subjects = classSubjectsFor(subject)
  if (n === null || subjects.length === 0) return null
  const band = gradeBandFor(n)

  if (subjects.length === 2) {
    // No package price: always one price per subject.
    return {
      path: `/pricing?${new URLSearchParams({ band }).toString()}`,
      label: `See tuition for Math and English, Grade ${n} →`,
      priceLine: `Classes start at ${corePrice('math', band)} for Math and ${corePrice('english', band)} for English per month, Grade ${n}. ${LEVEL_NOTE}`,
    }
  }

  const [only] = subjects
  return {
    path: `/pricing?${new URLSearchParams({ subject: only, band }).toString()}`,
    label: `See tuition for ${SUBJECT_LABEL[only]}, Grade ${n} →`,
    priceLine: `Classes start at ${corePrice(only, band)}/month for ${SUBJECT_LABEL[only]}, ${BAND_GRADES[band]}. ${LEVEL_NOTE}`,
  }
}

/** Query string to carry subject + band to the thank-you page (no personal details). */
export function tuitionQueryFor(subject: string, grade: string): URLSearchParams {
  const params = new URLSearchParams()
  const n = gradeNumber(grade)
  const subjects = classSubjectsFor(subject)
  if (n === null || subjects.length === 0) return params
  if (subjects.length === 1) params.set('subject', subjects[0])
  params.set('band', gradeBandFor(n))
  return params
}

/** Reverse of tuitionQueryFor, for the thank-you page; unknown values → generic link. */
export function tuitionLinkFromQuery(subject: string | undefined, band: string | undefined): TuitionLink {
  const validBand = band === 'elementary' || band === 'middle' || band === 'high' ? band : null
  const validSubject = subject === 'math' || subject === 'english' ? subject : null
  if (!validBand) {
    return { path: '/pricing', label: 'See tuition →', priceLine: `Math and English classes, Grades 3–12. ${LEVEL_NOTE}` }
  }
  if (!validSubject) {
    return {
      path: `/pricing?band=${validBand}`,
      label: `See tuition for Math and English, ${BAND_GRADES[validBand]} →`,
      priceLine: `Classes start at ${corePrice('math', validBand)} for Math and ${corePrice('english', validBand)} for English per month, ${BAND_GRADES[validBand]}. ${LEVEL_NOTE}`,
    }
  }
  return {
    path: `/pricing?subject=${validSubject}&band=${validBand}`,
    label: `See tuition for ${SUBJECT_LABEL[validSubject]}, ${BAND_GRADES[validBand]} →`,
    priceLine: `Classes start at ${corePrice(validSubject, validBand)}/month for ${SUBJECT_LABEL[validSubject]}, ${BAND_GRADES[validBand]}. ${LEVEL_NOTE}`,
  }
}
