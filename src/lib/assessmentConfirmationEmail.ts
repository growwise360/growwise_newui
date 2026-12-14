/**
 * Parent confirmation email for the /book-assessment form.
 *
 * Main button: pick a time on Cal.com (free assessment only). Secondary button: tuition for the
 * child's subject and grade (prices from class-prices.ts via tuitionLink). No personal details
 * in any link.
 */
import { CONTACT_INFO } from '@/lib/constants'
import { FREE_ASSESSMENT_BOOKING_URL } from '@/config/booking'
import { getCanonicalSiteUrl } from '@/lib/seo/siteUrl'
import { tuitionLinkFor } from '@/lib/tuitionLink'

export interface AssessmentConfirmationEmailInput {
  studentName: string
  grade: string
  /** First subject chosen on the form ("Math", "English", "Both", "SAT/PSAT", …). */
  subject: string
  assessmentType: string
  mode: string
  schedule: string
  hearAboutUs?: string
  /** True once the parent has booked on Cal.com. The form email is sent before booking, so false today. */
  booked: boolean
}

export interface RenderedEmail {
  subject: string
  html: string
  text: string
}

const UTM = 'utm_source=email&utm_medium=email&utm_campaign=assessment_confirmation'

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export function isFullDiagnostic(assessmentType: string): boolean {
  return /full diagnostic/i.test(assessmentType)
}

/** Original bullets kept as they were (the rest of the GGW-56 rewrite comes later). */
const UNCHANGED_NEXT_STEPS = [
  "We'll send you assessment preparation materials",
  "You'll receive a calendar invitation with the confirmed date and time",
  "We'll send a reminder email 24 hours before your assessment",
  "After the assessment, we'll provide detailed feedback and recommendations",
]

/** "What happens next" lines, in order. The old "we'll contact you within 24 hours to confirm" is gone. */
export function nextStepLines(input: Pick<AssessmentConfirmationEmailInput, 'assessmentType' | 'booked'>): string[] {
  if (isFullDiagnostic(input.assessmentType)) {
    // Staff arrange the paid diagnostic, so there is no Cal.com step.
    return ["We'll call or text you within 24 hours to set a time and the $49 payment.", ...UNCHANGED_NEXT_STEPS]
  }
  const first = input.booked
    ? 'Your assessment is booked. Cal.com has emailed you the time and link. Reschedule from that email if needed.'
    : `Pick your time here: ${FREE_ASSESSMENT_BOOKING_URL}. If you don't book within 24 hours, we'll call or text you.`
  return [first, ...UNCHANGED_NEXT_STEPS]
}

export function renderAssessmentConfirmationEmail(input: AssessmentConfirmationEmailInput): RenderedEmail {
  const site = getCanonicalSiteUrl()
  const tuition = tuitionLinkFor(input.subject, input.grade)
  const tuitionUrl = tuition ? `${site}${tuition.path}${tuition.path.includes('?') ? '&' : '?'}${UTM}` : null
  const showBookButton = !isFullDiagnostic(input.assessmentType) && !input.booked
  const steps = nextStepLines(input)

  const stepHtml = (line: string) =>
    escapeHtml(line).replace(
      escapeHtml(FREE_ASSESSMENT_BOOKING_URL),
      `<a href="${FREE_ASSESSMENT_BOOKING_URL}" style="color: #B84A17; font-weight: bold;">${escapeHtml(FREE_ASSESSMENT_BOOKING_URL.replace(/^https:\/\//, ''))}</a>`,
    )

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #0F172A;">
      <div style="text-align: center; margin-bottom: 30px;">
        <h1 style="color: #1F396D; margin: 0;">Thanks for Your Request!</h1>
        <p style="color: #B84A17; font-size: 18px; margin: 10px 0;">Your assessment request has been received</p>
      </div>

      <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h3 style="color: #1F396D; margin-top: 0;">Request Details</h3>
        <p><strong>Student Name:</strong> ${escapeHtml(input.studentName)}</p>
        <p><strong>Grade:</strong> ${escapeHtml(input.grade)}</p>
        <p><strong>Subject:</strong> ${escapeHtml(input.subject)}</p>
        <p><strong>Assessment Type:</strong> ${escapeHtml(input.assessmentType)}</p>
        <p><strong>Mode:</strong> ${escapeHtml(input.mode)}</p>
        <p><strong>Preferred Schedule:</strong> ${escapeHtml(input.schedule)}</p>
        ${input.hearAboutUs ? `<p><strong>How you heard about us:</strong> ${escapeHtml(input.hearAboutUs)}</p>` : ''}
      </div>

      <div style="background-color: #fff; padding: 20px; border-radius: 8px; border-left: 4px solid #B84A17; margin: 20px 0;">
        <h3 style="color: #1F396D; margin-top: 0;">What Happens Next?</h3>
        <ul>
          ${steps.map((line) => `<li style="margin-bottom: 6px;">${stepHtml(line)}</li>`).join('\n          ')}
        </ul>
      </div>

      ${showBookButton ? `
      <div style="text-align: center; margin: 28px 0 12px;">
        <a href="${FREE_ASSESSMENT_BOOKING_URL}" style="background-color: #B84A17; color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 999px; display: inline-block; font-weight: bold;">Pick your assessment time</a>
      </div>` : ''}

      ${tuition && tuitionUrl ? `
      <div style="text-align: center; margin: 20px 0 28px;">
        <p style="color: #475569; font-size: 14px; margin: 0 0 12px;">${escapeHtml(tuition.priceLine)}</p>
        <a href="${tuitionUrl}" style="background-color: #ffffff; color: #1F396D; padding: 12px 24px; text-decoration: none; border-radius: 999px; display: inline-block; font-weight: bold; border: 2px solid #1F396D;">${escapeHtml(tuition.label)}</a>
      </div>` : ''}

      <hr style="margin: 30px 0; border: none; border-top: 1px solid #ddd;">
      <p style="color: #666; font-size: 12px; text-align: center;">
        This email was sent from GrowWise Educational Services<br>
        If you have any questions, please contact us at ${CONTACT_INFO.email}
      </p>
    </div>
  `

  const text = [
    'Thanks for Your Request!',
    '',
    'Your assessment request has been received.',
    '',
    'Request Details:',
    `Student Name: ${input.studentName}`,
    `Grade: ${input.grade}`,
    `Subject: ${input.subject}`,
    `Assessment Type: ${input.assessmentType}`,
    `Mode: ${input.mode}`,
    `Preferred Schedule: ${input.schedule}`,
    input.hearAboutUs ? `How you heard about us: ${input.hearAboutUs}` : '',
    '',
    'What Happens Next?',
    ...steps.map((line) => `- ${line}`),
    '',
    tuition && tuitionUrl ? `${tuition.priceLine}\n${tuition.label.replace(/ →$/, '')}: ${tuitionUrl}` : '',
    '',
    `If you have any questions, please contact us at ${CONTACT_INFO.email}`,
  ]
    .filter((line, i, all) => !(line === '' && all[i - 1] === ''))
    .join('\n')

  return { subject: 'Thank you for requesting an assessment with GrowWise!', html, text }
}
