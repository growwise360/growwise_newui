/** @jest-environment node */

import { POST } from '@/app/api/summer-camp-summercamp/route'
import {
  addSummerCampSummercampContactToBrevoList,
  sendBrevoTransactionalEmail,
  upsertSummerWaitlistLeadInBrevo,
} from '@/lib/brevo'
import { syncHubSpotLeadIfConfigured } from '@/lib/hubspot/submitForm'
import { CONTACT_INFO } from '@/lib/constants'

/**
 * POST /api/summer-camp-summercamp with `mode: 'waitlist'` — the Summer 2027 early-bird waitlist
 * modal on /camps/summer. Email, Brevo and HubSpot are mocked: no real lead is sent from tests.
 */

jest.mock('@/lib/brevo', () => ({
  isBrevoTransactionalReady: jest.fn(() => true),
  sendBrevoTransactionalEmail: jest.fn(async () => ({ success: true, messageId: 'test-message' })),
  addSummerCampSummercampContactToBrevoList: jest.fn(async () => ({ success: true })),
  upsertSummerWaitlistLeadInBrevo: jest.fn(async () => ({ success: true })),
}))
jest.mock('@/lib/hubspot/submitForm', () => ({
  splitFullName: (name: string) => {
    const [firstname = '', ...rest] = name.split(' ')
    return { firstname, lastname: rest.join(' ') }
  },
  syncHubSpotLeadIfConfigured: jest.fn(async () => undefined),
}))
jest.mock('@/lib/email', () => ({ sendEmail: jest.fn(async () => ({ success: false, error: 'smtp off' })) }))

const mockedSend = sendBrevoTransactionalEmail as jest.MockedFunction<typeof sendBrevoTransactionalEmail>
const mockedWaitlist = upsertSummerWaitlistLeadInBrevo as jest.MockedFunction<typeof upsertSummerWaitlistLeadInBrevo>
const mockedGuideList = addSummerCampSummercampContactToBrevoList as jest.MockedFunction<
  typeof addSummerCampSummercampContactToBrevoList
>
const mockedHubSpot = syncHubSpotLeadIfConfigured as jest.MockedFunction<typeof syncHubSpotLeadIfConfigured>

const WAITLIST_PAYLOAD = {
  mode: 'waitlist',
  parentName: 'Test Parent',
  email: 'Test.Parent@example.com',
  phone: '925-555-0142',
  childGrade: '5',
  campInterest: 'robotics',
  locale: 'en',
}

function request(body: Record<string, unknown>): Request {
  return new Request('http://localhost/api/summer-camp-summercamp', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
}

type SentMail = { to: string; subject: string; html: string; text: string; attachments?: unknown[] }
const sentMails = (): SentMail[] => mockedSend.mock.calls.map((c) => c[0] as SentMail)

beforeEach(() => {
  jest.clearAllMocks()
  jest.spyOn(console, 'log').mockImplementation(() => undefined)
  jest.spyOn(console, 'warn').mockImplementation(() => undefined)
  jest.spyOn(console, 'error').mockImplementation(() => undefined)
})

describe('summer waitlist (mode: waitlist)', () => {
  it('saves the parent to the waitlist list before any email, with phone, grade and interest', async () => {
    const res = await POST(request(WAITLIST_PAYLOAD))
    const json = (await res.json()) as { success: boolean }

    expect(res.status).toBe(200)
    expect(json.success).toBe(true)
    expect(mockedWaitlist).toHaveBeenCalledWith(
      expect.objectContaining({
        email: 'test.parent@example.com',
        firstName: 'Test',
        lastName: 'Parent',
        phone: '925-555-0142',
        grade: '5th grade',
        campInterest: 'Robotics',
      }),
    )
    expect(mockedWaitlist.mock.invocationCallOrder[0]).toBeLessThan(mockedSend.mock.invocationCallOrder[0])
    // Not the 2026 guide flow: no guide list add.
    expect(mockedGuideList).not.toHaveBeenCalled()
  })

  it('sends a waitlist confirmation without the 2026 brochure, dates or prices', async () => {
    await POST(request(WAITLIST_PAYLOAD))
    const parentMail = sentMails().find((m) => m.to === 'test.parent@example.com')
    expect(parentMail).toBeDefined()
    expect(parentMail?.subject).toMatch(/Summer 2027 waitlist/)
    expect(parentMail?.attachments).toBeUndefined()
    const body = `${parentMail?.html} ${parentMail?.text}`
    expect(body).not.toMatch(/\.pdf|Reserve a Spot|2026|\$\d/i)

    const teamMail = sentMails().find((m) => m.to === CONTACT_INFO.businessEmail)
    expect(teamMail?.subject).toMatch(/waitlist/i)
    expect(teamMail?.text).toContain('Phone: 925-555-0142')
  })

  it('still succeeds when the email fails but Brevo saved the parent', async () => {
    mockedSend.mockResolvedValue({ success: false, error: 'brevo mail down' })
    const res = await POST(request(WAITLIST_PAYLOAD))
    expect(res.status).toBe(200)
    expect(mockedHubSpot).toHaveBeenCalled()
  })

  it('returns an error only when both the Brevo save and the email fail', async () => {
    mockedSend.mockResolvedValue({ success: false, error: 'brevo mail down' })
    mockedWaitlist.mockResolvedValueOnce({ success: false, error: 'brevo down' })
    const res = await POST(request(WAITLIST_PAYLOAD))
    expect(res.status).toBe(503)
    expect(mockedHubSpot).not.toHaveBeenCalled()
  })

  it('flags a failed Brevo save in the team email', async () => {
    mockedSend.mockResolvedValue({ success: true, messageId: 'ok' })
    mockedWaitlist.mockResolvedValueOnce({ success: false, error: 'brevo down' })
    await POST(request(WAITLIST_PAYLOAD))
    const teamMail = sentMails().find((m) => m.to === CONTACT_INFO.businessEmail)
    expect(teamMail?.html).toContain('Brevo save FAILED')
    const parentMail = sentMails().find((m) => m.to === 'test.parent@example.com')
    expect(parentMail?.html).not.toContain('Brevo')
  })

  it('rejects an incomplete waitlist form', async () => {
    const res = await POST(request({ ...WAITLIST_PAYLOAD, campInterest: '' }))
    expect(res.status).toBe(400)
    expect(mockedWaitlist).not.toHaveBeenCalled()
  })
})
