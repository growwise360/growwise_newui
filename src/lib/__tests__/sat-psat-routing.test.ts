import fs from 'node:fs'
import path from 'node:path'

import { SAT_PREP_FAQ_JSONLD } from '@/lib/schema/course-hub-jsonld-faqs'

/**
 * P1-09: GrowWise offers SAT/PSAT prep only (no ACT offer). Every visible
 * test-prep label must match its SAT/PSAT destination, and ACT must never be
 * presented as an offer that silently routes to the SAT path.
 */
const ROOT = process.cwd()
const read = (rel: string): string => fs.readFileSync(path.join(ROOT, rel), 'utf8')
const readJson = <T>(rel: string): T => JSON.parse(read(rel)) as T

/** Offer-style ACT labels: "SAT/ACT", "SAT / ACT Prep", "ACT Test Prep", "ACT Support". */
const ACT_OFFER_LABEL = /SAT\s*\/\s*ACT|\bACT (Test )?Prep\b|\bACT Support\b|\bACT-focused\b/

const OFFER_SURFACES = [
  'public/api/mock/en/footer.json',
  'public/api/mock/en/contact.json',
  'public/api/mock/en/home.json',
  'public/api/mock/en/academic.json',
  'public/api/mock/en/english-courses.json',
  'src/i18n/messages/en.json',
  'src/app/[locale]/enroll/EnrollPageClient.tsx',
  'src/components/sections/Features.tsx',
  'src/components/referrals/ReferralForm.tsx',
  'src/app/api/knowledge-base/route.ts',
  'src/lib/llm.ts',
  'src/lib/growvyGuardrails.ts',
  'src/components/SATPage.tsx',
  'src/components/sections/home/HomeAcademicSection.tsx',
  'src/lib/patterns.ts',
  'src/app/[locale]/growwise-blogs/how-to-identify-learning-gaps-in-your-childs-education-at-home-parent-guide/page.tsx',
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

describe('SAT/PSAT test-prep routing (P1-09)', () => {
  it.each(OFFER_SURFACES)('%s has no ACT offer label', (rel) => {
    // Includes the footer "Curriculum aligned with" line: no ACT anywhere (owner decision).
    expect(read(rel)).not.toMatch(ACT_OFFER_LABEL)
  })

  it('every footer/header link to /courses/sat-prep is labeled SAT (no ACT)', () => {
    const links = [
      ...collectLinks(readJson('public/api/mock/en/footer.json')),
      ...collectLinks(readJson('public/api/mock/en/header.json')),
    ].filter((link) => link.href === '/courses/sat-prep')

    expect(links.length).toBeGreaterThan(0)
    for (const link of links) {
      expect(link.label).toMatch(/SAT/)
      expect(link.label).not.toMatch(/\bACT\b/)
    }
  })

  it('labels the intake test-prep choices SAT/PSAT', () => {
    expect(read('src/app/[locale]/enroll/EnrollPageClient.tsx')).toContain(
      '<SelectItem value="sat-act">SAT / PSAT Prep</SelectItem>',
    )
    expect(read('src/i18n/messages/en.json')).toContain('"sat": "SAT/PSAT"')
    expect(read('public/api/mock/en/contact.json')).toContain('"label": "SAT/PSAT Test Prep"')
    expect(read('src/app/[locale]/book-assessment/BookAssessmentPageClient.tsx')).toContain("'SAT/PSAT'")
  })

  it('uses one SAT readiness CTA that prefills the SAT/PSAT assessment subject', () => {
    const satPage = read('src/components/SATPage.tsx')
    expect(satPage).toContain("const SAT_READINESS_CTA_LABEL = 'Request a free SAT readiness assessment';")
    expect(satPage).toContain("const SAT_READINESS_ASSESSMENT_PATH = '/book-assessment?subject=SAT%2FPSAT';")
    expect(decodeURIComponent('SAT%2FPSAT')).toBe('SAT/PSAT')

    // Hero and closing CTA both use the shared label and path, each next to the format/next-step line.
    const ctaUses = satPage.split('{SAT_READINESS_CTA_LABEL}').length - 1
    expect(ctaUses).toBe(2)
    expect(satPage.split('{SAT_READINESS_NEXT_STEP}').length - 1).toBe(2)
    expect(satPage).not.toContain("publicPath('/book-assessment', locale)")
    expect(satPage).not.toContain('Get More Information</Button>')
  })

  it('answers the ACT FAQ with a clear no, identically in visible copy and JSON-LD', () => {
    const satPage = read('src/components/SATPage.tsx')
    const faq = SAT_PREP_FAQ_JSONLD.find((item) => /ACT prep/.test(item.question))
    expect(faq).toBeDefined()
    expect(faq?.answer).toMatch(/^No\. GrowWise offers SAT and PSAT preparation only/)
    expect(faq?.answer).not.toMatch(/contact us to discuss/i)
    expect(satPage).toContain(`a: '${faq?.answer ?? ''}'`)
  })
})
