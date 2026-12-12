/** @jest-environment node */

import { POST } from '@/app/api/assessment/route'
import { __resetForTests } from '@/lib/chatRateLimit'
import { sendBrevoTransactionalEmail } from '@/lib/brevo'
import { syncHubSpotLeadIfConfigured } from '@/lib/hubspot/submitForm'
import { sendFormSms } from '@/lib/twilioSms'
import { CONTACT_INFO } from '@/lib/constants'

/**
 * Server side of "Request a free 30-minute assessment" (/book-assessment → POST /api/assessment).
 * Email, SMS, HubSpot and visitor logging are mocked: no real lead is ever sent from tests.
 */

jest.mock('@/lib/brevo', () => ({
  isBrevoTransactionalReady: jest.fn(() => true),
  sendBrevoTransactionalEmail: jest.fn(async () => ({ success: true, messageId: 'test-message' })),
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
jest.mock('@/lib/analytics/visitorEventLogger', () => ({ logVisitorEvent: jest.fn(async () => undefined) }))

const mockedSendEmail = sendBrevoTransactionalEmail as jest.MockedFunction<typeof sendBrevoTransactionalEmail>
const mockedHubSpot = syncHubSpotLeadIfConfigured as jest.MockedFunction<typeof syncHubSpotLeadIfConfigured>
const mockedSms = sendFormSms as jest.MockedFunction<typeof sendFormSms>

/**
 * Test fixture only — never a production lead. Captured from the real /book-assessment form
 * in a browser (desktop and mobile send the same shape); IDs replaced with placeholders.
 */
const FORM_PAYLOAD = {
  parentName: 'Test Parent',
  email: 'test.parent@example.com',
  countryCode: '+1',
  phone: '+19255550142',
  studentName: 'Not provided yet',
  grade: 'Grade 7',
  subjects: ['Math'],
  assessmentType: 'Free 30-Minute Assessment',
  mode: 'Flexible',
  schedule: 'Flexible - discuss during callback',
  hearAboutUs: '',
  landingUrl: 'http://127.0.0.1:3000/book-assessment',
  visitor_id: 'visitor_test',
  session_id: 'session_test',
  notes: 'Subject interest: Math',
  agreeToCommunications: false,
  sms_consent: false,
}

function assessmentRequest(body: Record<string, unknown>, origin = 'http://127.0.0.1:3000'): Request {
  return new Request('http://127.0.0.1:3000/api/assessment', {
    method: 'POST',
    headers: { origin, 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
}

type EmailCall = { to: string | string[]; subject: string; html: string; text: string }
const sentEmails = (): EmailCall[] => mockedSendEmail.mock.calls.map(([options]) => options as unknown as EmailCall)

describe('POST /api/assessment (Request a free assessment)', () => {
  const originalUserEmailFlag = process.env.ENABLE_USER_CONFIRMATION_EMAIL

  beforeEach(() => {
    __resetForTests()
    jest.clearAllMocks()
    process.env.ENABLE_USER_CONFIRMATION_EMAIL = 'true'
  })

  afterAll(() => {
    process.env.ENABLE_USER_CONFIRMATION_EMAIL = originalUserEmailFlag
  })

  it('accepts the payload the booking form sends and notifies the business', async () => {
    const response = await POST(assessmentRequest(FORM_PAYLOAD))
    const json = (await response.json()) as { success?: boolean; message?: string }

    expect(response.status).toBe(200)
    expect(json.success).toBe(true)
    expect(json.message).toMatch(/Assessment request received/)

    const emails = sentEmails()
    const business = emails.find((e) => e.to === CONTACT_INFO.businessEmail)
    expect(business).toBeDefined()
    expect(`${business?.html}${business?.text}`).toContain('test.parent@example.com')

    const parent = emails.find((e) => e.to === FORM_PAYLOAD.email)
    expect(parent?.subject).toMatch(/requesting an assessment/i)

    expect(mockedHubSpot).toHaveBeenCalledTimes(1)
    expect(mockedSms).toHaveBeenCalledWith(expect.objectContaining({ sms_consent: false, type: 'assessment' }))
  })

  it('assessment emails do not promise a 45/60-minute assessment or use "Book" wording', async () => {
    await POST(assessmentRequest(FORM_PAYLOAD))
    for (const email of sentEmails()) {
      const body = `${email.subject}\n${email.html}\n${email.text}`
      expect(body).not.toMatch(/\b(45|60)[- ]minute (free )?assessment/i)
      expect(body).not.toMatch(/\bBook (a |your )?(free )?assessment/i)
    }
  })

  it('rejects a submission missing the phone number', async () => {
    const { phone: _phone, ...withoutPhone } = FORM_PAYLOAD
    const response = await POST(assessmentRequest(withoutPhone))
    expect(response.status).toBe(400)
    expect(mockedSendEmail).not.toHaveBeenCalled()
  })

  it('rejects an invalid email address', async () => {
    const response = await POST(assessmentRequest({ ...FORM_PAYLOAD, email: 'not-an-email' }))
    expect(response.status).toBe(400)
    expect(mockedSendEmail).not.toHaveBeenCalled()
  })

  it('rejects requests from other sites', async () => {
    const response = await POST(assessmentRequest(FORM_PAYLOAD, 'https://evil.example'))
    expect(response.status).toBe(403)
    expect(mockedSendEmail).not.toHaveBeenCalled()
  })

  it('returns a clear error (not a false success) when the email cannot be sent', async () => {
    mockedSendEmail.mockResolvedValue({ success: false, error: 'brevo down' } as Awaited<
      ReturnType<typeof sendBrevoTransactionalEmail>
    >)
    const response = await POST(assessmentRequest(FORM_PAYLOAD))
    const json = (await response.json()) as { success?: boolean; message?: string }
    expect(response.status).toBe(500)
    expect(json.success).toBe(false)
    expect(json.message).toMatch(/could not send your assessment request/i)
    expect(mockedHubSpot).not.toHaveBeenCalled()
  })
})
