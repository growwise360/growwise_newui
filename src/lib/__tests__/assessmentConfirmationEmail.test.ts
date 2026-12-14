import { describe, expect, it } from '@jest/globals'
import { FREE_ASSESSMENT_BOOKING_URL } from '@/config/booking'
import { nextStepLines, renderAssessmentConfirmationEmail, type AssessmentConfirmationEmailInput } from '@/lib/assessmentConfirmationEmail'

const base: AssessmentConfirmationEmailInput = {
  studentName: 'Test Student',
  grade: 'Grade 10',
  subject: 'Math',
  assessmentType: 'Free Assessment (40 min)',
  mode: 'In person',
  schedule: 'Weekdays',
  booked: false,
}

describe('assessment confirmation email', () => {
  it('main button books on Cal.com, then the navy tuition button', () => {
    const { html } = renderAssessmentConfirmationEmail(base)
    const book = html.indexOf('>Pick your assessment time</a>')
    const tuition = html.indexOf('>See tuition for Math, Grade 10 →</a>')
    expect(book).toBeGreaterThan(-1)
    expect(tuition).toBeGreaterThan(book)
    expect(html).toContain(`href="${FREE_ASSESSMENT_BOOKING_URL}" style="background-color: #B84A17`)
    expect(html).toMatch(/href="https:\/\/growwiseschool\.org\/pricing\?subject=math&band=high&utm_source=email&utm_medium=email&utm_campaign=assessment_confirmation"[^>]*border: 2px solid #1F396D/)
  })

  it('tuition link has no personal details', () => {
    const { html, text } = renderAssessmentConfirmationEmail(base)
    const links = [...html.matchAll(/href="([^"]+)"/g), ...text.matchAll(/(https:\/\/\S+)/g)].map((m) => m[1])
    for (const link of links) expect(link).not.toMatch(/Test|Student|Weekdays/)
  })

  it('not booked: pick your time, then a call or text after 24 hours', () => {
    expect(nextStepLines(base)[0]).toBe(
      `Pick your time here: ${FREE_ASSESSMENT_BOOKING_URL}. If you don't book within 24 hours, we'll call or text you.`,
    )
  })

  it('booked: points to the Cal.com email and drops the book button', () => {
    const { html } = renderAssessmentConfirmationEmail({ ...base, booked: true })
    expect(html).toContain('Your assessment is booked. Cal.com has emailed you the time and link. Reschedule from that email if needed.')
    expect(html).not.toContain('Pick your assessment time')
  })

  it('Full Diagnostic: staff call about time and payment, no Cal.com button', () => {
    const { html } = renderAssessmentConfirmationEmail({ ...base, assessmentType: 'Full Diagnostic (60 min, $49)' })
    expect(html).toContain('set a time and the $49 payment')
    expect(html).not.toContain('Pick your assessment time')
  })

  it('removes "contact you within 24 hours to confirm" and "Visit Our Website"', () => {
    const { html, text } = renderAssessmentConfirmationEmail(base)
    for (const body of [html, text]) {
      expect(body).not.toMatch(/contact you within 24 hours to confirm/i)
      expect(body).not.toMatch(/Visit Our Website/i)
      expect(body).not.toMatch(/discount|save|% off|bonus/i)
    }
  })

  it('no tuition block for subjects not on /pricing', () => {
    const { html, text } = renderAssessmentConfirmationEmail({ ...base, subject: 'SAT/PSAT' })
    expect(html).not.toContain('See tuition')
    expect(text).not.toContain('See tuition')
  })

  it('plain text carries the price line and tuition URL', () => {
    const { text } = renderAssessmentConfirmationEmail({ ...base, subject: 'Both', grade: 'Grade 7' })
    expect(text).toMatch(/Classes start at \$\d+ for Math and \$\d+ for English per month, Grade 7\./)
    expect(text).toContain('https://growwiseschool.org/pricing?band=middle&utm_source=email')
  })
})
