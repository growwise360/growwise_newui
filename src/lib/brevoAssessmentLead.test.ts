/** @jest-environment node */

import {
  addBulletinContactToBrevoList,
  upsertAssessmentLeadInBrevo,
  upsertMathFinalsLeadInBrevo,
  upsertSummerWaitlistLeadInBrevo,
  upsertWebsiteLeadInBrevo,
  type AssessmentLeadBrevoInput,
  type MathFinalsLeadBrevoInput,
} from '@/lib/brevo'

/** Test fixture only: fetch is mocked, nothing reaches Brevo. */
const LEAD: AssessmentLeadBrevoInput = {
  email: 'Test.Parent@Example.com',
  firstName: 'Test',
  lastName: 'Parent',
  phone: '+19255550142',
  grade: 'Grade 7',
  subjectInterest: 'Math',
  assessmentType: 'Free 40-Minute Assessment',
  utmSource: 'google',
  utmMedium: '',
  utmCampaign: '',
  submittedAtIso: '2026-12-12T18:00:00.000Z',
}

type SentBody = { email: string; attributes: Record<string, string>; listIds?: number[]; updateEnabled: boolean }

describe('upsertAssessmentLeadInBrevo (list #8)', () => {
  const env = { ...process.env }
  const fetchMock = jest.fn()
  const bodies = (): SentBody[] =>
    fetchMock.mock.calls.map(([, init]) => JSON.parse((init as RequestInit).body as string) as SentBody)

  beforeEach(() => {
    process.env.BREVO_API_KEY = 'test-key'
    process.env.BREVO_LIST_ASSESSMENT = '8'
    fetchMock.mockReset()
    global.fetch = fetchMock as unknown as typeof fetch
  })

  afterAll(() => {
    process.env = env
  })

  it('saves the contact on list 8 with the form details', async () => {
    fetchMock.mockResolvedValueOnce(new Response('{"id":1}', { status: 201 }))

    const result = await upsertAssessmentLeadInBrevo(LEAD)

    expect(result).toEqual({ success: true })
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock.mock.calls[0][0]).toBe('https://api.brevo.com/v3/contacts')
    const body = bodies()[0]
    expect(body.email).toBe('test.parent@example.com')
    expect(body.listIds).toEqual([8])
    expect(body.updateEnabled).toBe(true)
    expect(body.attributes).toEqual({
      FIRSTNAME: 'Test',
      LASTNAME: 'Parent',
      SOURCE: 'book_assessment',
      BOOKED: 'no',
      SUBMITTED_AT: '2026-12-12T18:00:00.000Z',
      PHONE: '+19255550142',
      GRADE: 'Grade 7',
      SUBJECT_INTEREST: 'Math',
      ASSESSMENT_TYPE: 'Free 40-Minute Assessment',
      UTM_SOURCE: 'google',
    })
  })

  it('retries with name only when Brevo rejects the details, so the parent still lands on the list', async () => {
    fetchMock
      .mockResolvedValueOnce(new Response('{"message":"Attribute GRADE not found"}', { status: 400 }))
      .mockResolvedValueOnce(new Response(null, { status: 204 }))

    const result = await upsertAssessmentLeadInBrevo(LEAD)

    expect(result.success).toBe(true)
    expect(result.error).toMatch(/Saved without details/)
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(bodies()[1].attributes).toEqual({ FIRSTNAME: 'Test', LASTNAME: 'Parent' })
    expect(bodies()[1].listIds).toEqual([8])
  })

  it('reports a failure on a server error without retrying', async () => {
    fetchMock.mockResolvedValueOnce(new Response('{"message":"unavailable"}', { status: 503 }))

    const result = await upsertAssessmentLeadInBrevo(LEAD)

    expect(result).toEqual({ success: false, error: 'unavailable' })
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('does nothing when the list is not configured', async () => {
    delete process.env.BREVO_LIST_ASSESSMENT

    const result = await upsertAssessmentLeadInBrevo(LEAD)

    expect(result.skipped).toBe(true)
    expect(fetchMock).not.toHaveBeenCalled()
  })
})

describe('upsertSummerWaitlistLeadInBrevo (Summer 2027 Waitlist, #38)', () => {
  const env = { ...process.env }
  const fetchMock = jest.fn()

  beforeEach(() => {
    process.env.BREVO_API_KEY = 'test-key'
    process.env.BREVO_LIST_SUMMER_WAITLIST = '38'
    fetchMock.mockReset()
    global.fetch = fetchMock as unknown as typeof fetch
  })

  afterAll(() => {
    process.env = env
  })

  it('saves the parent on the waitlist list with waitlist source', async () => {
    fetchMock.mockResolvedValueOnce(new Response('{"id":2}', { status: 201 }))
    const result = await upsertSummerWaitlistLeadInBrevo({
      email: 'Wait.List@Example.com',
      firstName: 'Wait',
      lastName: 'List',
      phone: '',
      grade: '5th grade',
      campInterest: 'Robotics',
      submittedAtIso: '2026-12-13T18:00:00.000Z',
    })
    expect(result).toEqual({ success: true })
    const body = JSON.parse((fetchMock.mock.calls[0][1] as RequestInit).body as string) as {
      email: string
      listIds: number[]
      attributes: Record<string, string>
    }
    expect(body.email).toBe('wait.list@example.com')
    expect(body.listIds).toEqual([38])
    expect(body.attributes).toEqual({
      FIRSTNAME: 'Wait',
      LASTNAME: 'List',
      SOURCE: 'summer_2027_waitlist',
      SUBMITTED_AT: '2026-12-13T18:00:00.000Z',
      GRADE: '5th grade',
      SUBJECT_INTEREST: 'Robotics',
    })
  })

  it('does nothing when the waitlist list is not configured', async () => {
    delete process.env.BREVO_LIST_SUMMER_WAITLIST
    const result = await upsertSummerWaitlistLeadInBrevo({
      email: 'a@b.co', firstName: 'A', lastName: '', phone: '', grade: '', campInterest: '', submittedAtIso: 'x',
    })
    expect(result.skipped).toBe(true)
    expect(fetchMock).not.toHaveBeenCalled()
  })
})

describe('all website leads → list #8, summer leads → summer list (owner, 2026-12-13)', () => {
  const env = { ...process.env }
  const fetchMock = jest.fn()
  const sent = (): SentBody[] =>
    fetchMock.mock.calls.map(([, init]) => JSON.parse((init as RequestInit).body as string) as SentBody)

  beforeEach(() => {
    process.env.BREVO_API_KEY = 'test-key'
    process.env.BREVO_LIST_ASSESSMENT = '8'
    process.env.BREVO_LIST_SUMMER_WAITLIST = '38'
    process.env.BREVO_LIST_BULLETIN = '25'
    delete process.env.BREVO_LIST_MATH_FINALS
    fetchMock.mockReset()
    fetchMock.mockImplementation(async () => new Response('{"id":1}', { status: 201 }))
    global.fetch = fetchMock as unknown as typeof fetch
  })

  afterAll(() => {
    process.env = env
  })

  it.each([
    ['enroll', 8],
    ['self_check', 8],
    ['workshop', 8],
    ['chatbot-contact', 8],
    ['book-trial-modal', 8],
    ['program_recommendation:/academic/english', 8],
    ['summer_math_enroll', 38],
    ['academic-summer-programs', 38],
    ['program_recommendation:/camps/summer', 38],
  ])('%s → list %i', async (source, list) => {
    const result = await upsertWebsiteLeadInBrevo({ source, email: 'Lead@Example.com', fullName: 'Test Parent' })
    expect(result).toEqual({ success: true })
    expect(sent()[0].listIds).toEqual([list])
    expect(sent()[0].email).toBe('lead@example.com')
    expect(sent()[0].attributes.SOURCE).toBe(source)
  })

  it('sends only attributes that exist in Brevo, skipping empty ones', async () => {
    await upsertWebsiteLeadInBrevo({ source: 'enroll', email: 'a@example.com', fullName: 'Test Parent', phone: '9255550142', grade: '', subjectInterest: 'Math' })
    const { attributes } = sent()[0]
    expect(Object.keys(attributes).sort()).toEqual(['FIRSTNAME', 'LASTNAME', 'PHONE', 'SOURCE', 'SUBJECT_INTEREST', 'SUBMITTED_AT'])
  })

  it('is skipped, not failed, when list #8 is not configured', async () => {
    delete process.env.BREVO_LIST_ASSESSMENT
    const result = await upsertWebsiteLeadInBrevo({ source: 'enroll', email: 'a@example.com' })
    expect(result).toMatchObject({ success: false, skipped: true })
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('math finals leads go on #8 even without their own list', async () => {
    const lead: MathFinalsLeadBrevoInput = {
      email: 'a@example.com',
      interestKey: 'algebra-1',
      interestLabel: 'Algebra 1',
      parentName: 'Test Parent',
      studentName: 'Test Student',
      grade: 'Grade 9',
      school: '',
      subject: 'Math',
      phone: '',
      notes: '',
      q4AgendaUploaded: false,
      submittedAtIso: '2026-12-13T18:00:00.000Z',
    }
    await upsertMathFinalsLeadInBrevo(lead)
    expect(sent()[0].listIds).toEqual([8])
  })

  it('bulletin sign-ups go on the bulletin list and #8', async () => {
    await addBulletinContactToBrevoList('a@example.com')
    expect(sent()[0].listIds).toEqual([25, 8])
  })
})
