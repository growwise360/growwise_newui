import fs from 'node:fs'
import path from 'node:path'

import {
  ENGLISH_COURSE_FAQ_JSONLD,
  ENGLISH_COURSE_MERGED_FAQ_JSONLD,
} from '@/lib/schema/course-hub-jsonld-faqs'
import { metadataConfig } from '@/lib/seo/metadataConfig'

const readSource = (...segments: string[]): string =>
  fs.readFileSync(path.join(process.cwd(), ...segments), 'utf8')

const hubSource = readSource('src', 'components', 'courses', 'EnglishHubPage.tsx')
const layoutSource = readSource('src', 'app', '[locale]', 'academic', 'english', 'layout.tsx')

/** Matches overall "Grades 1-8" / "grades 1–8" / "Grades 1 to 8" / "ELA-1-8" style claims. */
const STALE_OVERALL_RANGE = /(grades?\s*1\s*(?:[-–]|to)\s*8\b|ELA-1-8|K\s*[-–]\s*8)/i

describe('broad English offer grade coverage (Grades 3–12)', () => {
  it('uses Grades 3–12 in the /academic/english hero, H1 and core program', () => {
    expect(hubSource).toContain('English Programs - Grades 3–12')
    expect(hubSource).toContain('English Reading &amp; Writing Classes for Grades 3–12 in Dublin, CA')
    expect(hubSource).toContain("const heroStats = [\n  'Grades 3–12',")
    expect(hubSource).toContain('English Mastery is the core grades 3–12 program.')
    expect(hubSource).not.toMatch(STALE_OVERALL_RANGE)
  })

  it('uses Grades 3–12 for the English program card on the middle school tutoring page', () => {
    const middleSchoolSource = readSource('src', 'components', 'MiddleSchoolTutoringPage.tsx')
    expect(middleSchoolSource).toContain('English · Grades 3–12')
    expect(middleSchoolSource).not.toMatch(STALE_OVERALL_RANGE)
  })

  it('keeps verified narrower cohorts unchanged', () => {
    expect(hubSource).toContain("grade: 'Grades 3-5 specialist cohort'")
    expect(hubSource).toContain("grade: 'Grades 4-8'")
    expect(hubSource).toContain("grade: 'Grades 3-5'")
  })

  it('uses Grades 3–12 in the course JSON-LD', () => {
    expect(layoutSource).toContain('name: "English Tutoring Programs for Grades 3–12 | GrowWise Dublin CA"')
    expect(layoutSource).toContain('educationalLevel: "Grades 3–12"')
    expect(layoutSource).toContain('"Structured English programs for grades 3–12 in Dublin, CA')
    expect(layoutSource).not.toMatch(STALE_OVERALL_RANGE)
  })

  it('uses Grades 3–12 in English FAQ JSON-LD and metadata keywords', () => {
    const faqText = ENGLISH_COURSE_MERGED_FAQ_JSONLD.map((faq) => `${faq.question} ${faq.answer}`).join(' ')
    expect(faqText).not.toMatch(STALE_OVERALL_RANGE)
    expect(ENGLISH_COURSE_FAQ_JSONLD[0]?.answer).toContain('programs for grades 3–12 in Dublin, CA')

    const englishMeta = metadataConfig['/academic/english']
    expect(englishMeta).toBeDefined()
    expect(`${englishMeta?.title ?? ''} ${englishMeta?.description ?? ''} ${englishMeta?.keywords ?? ''}`).not.toMatch(
      STALE_OVERALL_RANGE,
    )
    expect(englishMeta?.keywords ?? '').toContain('Grades 3-12 English programs')
  })

  it('shows a distinct high school English section linking to a prefilled English assessment', () => {
    expect(hubSource).toContain('id="high-school-english"')
    expect(hubSource).toContain('High school English: analytical writing and close reading')
    for (const skill of ['Essay structure', 'Evidence', 'Reading analysis', 'Revision']) {
      expect(hubSource).toContain(`title: '${skill}'`)
    }
    expect(hubSource).toContain(
      "const HIGH_SCHOOL_ASSESSMENT_GRADES = ['Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'] as const",
    )
    expect(hubSource).toContain("new URLSearchParams({ subject: 'English', grade })")
    expect(hubSource).toContain("`${publicPath('/book-assessment', locale)}?${query}`")
  })

  it('builds the Grade 10 English assessment query the booking page accepts', () => {
    const query = new URLSearchParams({ subject: 'English', grade: 'Grade 10' }).toString()
    expect(query).toBe('subject=English&grade=Grade+10')
    const parsed = new URLSearchParams(query)
    expect(parsed.get('subject')).toBe('English')
    expect(parsed.get('grade')).toBe('Grade 10')
  })
})
