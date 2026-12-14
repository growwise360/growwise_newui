/** @jest-environment node */

import fs from 'node:fs'
import path from 'node:path'

import { POST } from '@/app/api/enroll/route'
import { __resetForTests } from '@/lib/chatRateLimit'
import { sendBrevoTransactionalEmail, upsertWebsiteLeadInBrevo } from '@/lib/brevo'
import { syncHubSpotLeadIfConfigured } from '@/lib/hubspot/submitForm'
import thankYou from '@/data/form-thank-you/en.json'

/**
 * P1-10: /enroll and /enroll-academic are enrollment INQUIRIES (staff call back
 * first). This suite documents which fields each step needs:
 *   - Inquiry (these forms): name, email, mobile, level/subject, contact consent.
 *     City is optional; postal code and child's name are not collected.
 *     Marketing updates are a separate optional opt-in.
 *   - Registration (`/enroll?program=` stepper / checkout): child details and
 *     payment — out of scope here and unchanged.
 */

jest.mock('@/lib/brevo', () => ({
  isBrevoTransactionalReady: jest.fn(() => true),
  sendBrevoTransactionalEmail: jest.fn(async () => ({ success: true, messageId: 'test-message' })),
  upsertWebsiteLeadInBrevo: jest.fn(async () => ({ success: true })),
}))
jest.mock('@/lib/hubspot/submitForm', () => ({
  splitFullName: (name: string) => {
    const [firstname = '', ...rest] = name.split(' ')
    return { firstname, lastname: rest.join(' ') }
  },
  syncHubSpotLeadIfConfigured: jest.fn(async () => undefined),
}))
jest.mock('@/lib/twilioSms', () => ({ sendFormSms: jest.fn(async () => undefined) }))
jest.mock('@/lib/email', () => ({ sendEmail: jest.fn(async () => ({ success: true, messageId: 'smtp' })) }))

const mockedSendEmail = sendBrevoTransactionalEmail as jest.MockedFunction<typeof sendBrevoTransactionalEmail>
const mockedBrevoLead = upsertWebsiteLeadInBrevo as jest.MockedFunction<typeof upsertWebsiteLeadInBrevo>
const mockedHubSpot = syncHubSpotLeadIfConfigured as jest.MockedFunction<typeof syncHubSpotLeadIfConfigured>

/** Test fixture only — never a production lead. */
const INQUIRY_FIXTURE = {
  fullName: 'Test Parent',
  email: 'test.parent@example.com',
  mobile: '(925) 555-0142',
  level: 'Grade 10',
  course: 'English',
  bootcamp: 'None',
  agree: true,
}

function enrollRequest(body: Record<string, unknown>): Request {
  return new Request('http://127.0.0.1:3000/api/enroll', {
    method: 'POST',
    headers: { origin: 'http://127.0.0.1:3000', 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
}

type EmailCall = { to: string | string[]; subject: string; html: string; text: string }
const sentEmails = (): EmailCall[] => mockedSendEmail.mock.calls.map(([options]) => options as unknown as EmailCall)

describe('enrollment inquiry API (P1-10)', () => {
  const originalUserEmailFlag = process.env.ENABLE_USER_CONFIRMATION_EMAIL

  beforeEach(() => {
    __resetForTests()
    jest.clearAllMocks()
    process.env.ENABLE_USER_CONFIRMATION_EMAIL = 'true'
  })

  afterAll(() => {
    process.env.ENABLE_USER_CONFIRMATION_EMAIL = originalUserEmailFlag
  })

  it('accepts an inquiry without city, postal code, or child name', async () => {
    const response = await POST(enrollRequest(INQUIRY_FIXTURE))
    const json = (await response.json()) as { success?: boolean; message?: string }

    expect(response.status).toBe(200)
    expect(json.success).toBe(true)
    expect(json.message).toMatch(/inquiry received/i)
  })

  it.each(['fullName', 'email', 'mobile', 'level'] as const)('still requires %s to route the inquiry', async (field) => {
    const body: Record<string, unknown> = { ...INQUIRY_FIXTURE }
    delete body[field]
    const response = await POST(enrollRequest(body))
    expect(response.status).toBe(400)
  })

  it('requires agreement to be contacted about this inquiry', async () => {
    const response = await POST(enrollRequest({ ...INQUIRY_FIXTURE, agree: false }))
    const json = (await response.json()) as { error?: string }
    expect(response.status).toBe(400)
    expect(json.error).toMatch(/contact you about this inquiry/i)
  })

  it('keeps marketing opt-in separate and off unless explicitly checked', async () => {
    await POST(enrollRequest(INQUIRY_FIXTURE))
    const defaultMessage = mockedHubSpot.mock.calls[0]?.[0].find((field) => field.name === 'message')?.value
    expect(defaultMessage).toContain('Marketing updates opt-in: no')

    __resetForTests()
    await POST(enrollRequest({ ...INQUIRY_FIXTURE, marketing_consent: true }))
    const optInMessage = mockedHubSpot.mock.calls[1]?.[0].find((field) => field.name === 'message')?.value
    expect(optInMessage).toContain('Marketing updates opt-in: yes')
    expect(optInMessage).toContain('Type: enrollment inquiry (staff to call back)')
  })

  it('emails say inquiry, never completed enrollment', async () => {
    await POST(enrollRequest(INQUIRY_FIXTURE))
    const [business, parent] = sentEmails()

    expect(business?.subject).toBe('New Enrollment Inquiry from Test Parent')
    expect(business?.text).toContain('They are not enrolled yet.')
    expect(business?.text).toContain('Location: Not provided')

    expect(parent?.subject).toBe('We received your GrowWise enrollment inquiry')
    for (const body of [parent?.html ?? '', parent?.text ?? '']) {
      expect(body).toContain('not enrolled yet')
      expect(body).not.toMatch(/thank you for enrolling|welcome package|learning account/i)
    }
  })
})

describe('enrollment inquiry lead in Brevo', () => {
  beforeEach(() => {
    __resetForTests()
    jest.clearAllMocks()
  })

  it('saves the inquiry with SOURCE enroll (all-leads list #8), name, phone and subject', async () => {
    const response = await POST(enrollRequest(INQUIRY_FIXTURE))
    expect(response.status).toBe(200)
    expect(mockedBrevoLead).toHaveBeenCalledWith({
      source: 'enroll',
      email: 'test.parent@example.com',
      fullName: 'Test Parent',
      phone: '(925) 555-0142',
      subjectInterest: 'English',
    })
  })

  it('still answers the parent when the Brevo save fails', async () => {
    mockedBrevoLead.mockResolvedValueOnce({ success: false, error: 'Brevo down' })
    const response = await POST(enrollRequest(INQUIRY_FIXTURE))
    expect(response.status).toBe(200)
    expect(mockedSendEmail).toHaveBeenCalled()
  })
})

describe('enrollment inquiry pages (P1-10)', () => {
  const read = (rel: string): string => fs.readFileSync(path.join(process.cwd(), rel), 'utf8')
  const enroll = read('src/app/[locale]/enroll/EnrollPageClient.tsx')
  const enrollAcademic = read('src/app/[locale]/enroll-academic/EnrollAcademicPageClient.tsx')
  const COMPLETED_ENROLLMENT_COPY = /Enroll Now|Complete Your Enrollment|Complete Registration|Processing (Enrollment|Registration)|Enrollment Failed|Register for Assessment/

  it.each([
    ['/enroll', enroll],
    ['/enroll-academic', enrollAcademic],
  ])('%s titles the form as an inquiry and drops non-routing fields', (_route, source) => {
    expect(source).toContain('Send Enrollment Inquiry')
    expect(source).not.toMatch(COMPLETED_ENROLLMENT_COPY)
    expect(source).not.toMatch(/id="(postal|postalCode|studentName)"/)
    expect(source).toMatch(/htmlFor="city"[^\n]*\(optional\)/)
    expect(source).toContain('agreeLabel={ENROLL_INQUIRY_CONTACT_CONSENT_LABEL}')
    expect(source).toContain('{ENROLL_INQUIRY_MARKETING_LABEL}')
  })

  it('confirmation pages say request received, not enrolled', () => {
    for (const key of ['enroll', 'enroll-academic'] as const) {
      const content = thankYou[key]
      expect(content.title).toMatch(/inquiry/i)
      expect(content.kicker).toContain('not enrolled yet')
      expect(JSON.stringify(content)).not.toMatch(/thank you for enrolling/i)
    }
  })
})
