import fs from 'node:fs'
import path from 'node:path'

import { SAT_PREP_FAQ_JSONLD } from '@/lib/schema/course-hub-jsonld-faqs'

/**
 * Test-prep offer (owner decision 2026-12-12): GrowWise offers SAT, ACT, and PSAT
 * prep for Grades 9–12 through one program at /courses/sat-prep. Every visible
 * test-prep label must name ACT consistently, and nothing may still say ACT is
 * not offered.
 */
const ROOT = process.cwd()
const read = (rel: string): string => fs.readFileSync(path.join(ROOT, rel), 'utf8')
const readJson = <T>(rel: string): T => JSON.parse(read(rel)) as T

/** Old "no ACT" statements that must not come back. */
const ACT_NOT_OFFERED = /does not offer ACT|ACT prep is not offered|not an ACT-specific|not ACT-specific|SAT and PSAT preparation only/i

const OFFER_SURFACES = [
  'public/api/mock/en/footer.json',
  'public/api/mock/en/contact.json',
  'public/api/mock/en/home.json',
  'public/api/mock/en/header.json',
  'src/i18n/messages/en.json',
  'src/app/[locale]/enroll/EnrollPageClient.tsx',
  'src/components/referrals/ReferralForm.tsx',
  'src/app/api/knowledge-base/route.ts',
  'src/lib/llm.ts',
  'src/lib/growvyGuardrails.ts',
  'src/components/SATPage.tsx',
  'src/lib/schema/course-hub-jsonld-faqs.ts',
  'src/app/llms.txt/route.ts',
  'src/data/december-blog-manifest.json',
  'src/data/december-blog-bodies.json',
]

interface FooterLink {
  label: string
  href: string
}

function collectLinks(node: unknown, out: FooterLink[] = []): FooterLink[] {
  if (Array.isArray(node)) {
    node.forEach((child) => collectLinks(child, out))
  } else if (node && typeof node === 'object') {
    const record = node as Record<string, unknown>
    if (typeof record.label === 'string' && typeof record.href === 'string') {
      out.push({ label: record.label, href: record.href })
    }
    Object.values(record).forEach((child) => collectLinks(child, out))
  }
  return out
}

describe('SAT, ACT & PSAT test-prep offer', () => {
  it.each(OFFER_SURFACES)('%s does not say ACT is not offered', (rel) => {
    expect(read(rel)).not.toMatch(ACT_NOT_OFFERED)
  })

  it('labels every footer/header link to /courses/sat-prep with SAT and ACT', () => {
    const links = collectLinks(readJson('public/api/mock/en/footer.json')).filter((link) => link.href === '/courses/sat-prep')
    expect(links.length).toBeGreaterThan(0)
    for (const link of links) expect(link.label).toMatch(/SAT \/ ACT/)
    expect(read('public/api/mock/en/header.json')).not.toMatch(/"title": "SAT Prep"/)
    expect(read('src/components/layout/Header/constants.ts')).toContain("title: 'SAT & ACT Prep'")
  })

  it('offers ACT in the intake and assessment choices', () => {
    expect(read('src/app/[locale]/enroll/EnrollPageClient.tsx')).toContain(
      '<SelectItem value="sat-act">SAT / ACT / PSAT Prep</SelectItem>',
    )
    expect(read('src/i18n/messages/en.json')).toContain('"sat": "SAT/ACT/PSAT"')
    expect(read('public/api/mock/en/contact.json')).toContain('"label": "SAT/ACT/PSAT Test Prep"')
    const assessment = read('src/app/[locale]/book-assessment/BookAssessmentPageClient.tsx')
    expect(assessment).toContain("'SAT/PSAT', 'ACT'")
    expect(assessment).toContain('<SelectItem value="ACT"')
  })

  it('uses one SAT or ACT readiness CTA that prefills the SAT/PSAT assessment subject', () => {
    const satPage = read('src/components/SATPage.tsx')
    expect(satPage).toContain("const SAT_READINESS_CTA_LABEL = 'Request a free SAT or ACT readiness assessment';")
    expect(satPage).toContain("const SAT_READINESS_ASSESSMENT_PATH = '/book-assessment?subject=SAT%2FPSAT';")
    expect(satPage.split('{SAT_READINESS_CTA_LABEL}').length - 1).toBe(2)
    expect(satPage.split('{SAT_READINESS_NEXT_STEP}').length - 1).toBe(2)
    expect(satPage).not.toContain('Get More Information</Button>')
  })

  it('answers the ACT FAQ with a clear yes, identically in visible copy and JSON-LD', () => {
    const satPage = read('src/components/SATPage.tsx')
    const faq = SAT_PREP_FAQ_JSONLD.find((item) => /ACT prep/.test(item.question))
    expect(faq).toBeDefined()
    expect(faq?.answer).toMatch(/^Yes\. GrowWise offers ACT prep alongside SAT and PSAT prep for Grades 9–12/)
    expect(faq?.answer).not.toMatch(/\$\d/)
    expect(satPage).toContain(`a: '${faq?.answer ?? ''}'`)
  })
})
