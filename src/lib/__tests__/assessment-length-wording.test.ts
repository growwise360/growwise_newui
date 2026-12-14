import { readFileSync } from 'node:fs'
import { join } from 'node:path'

/**
 * The free assessment is 40 minutes (matches the Cal.com "Book Assessment" event).
 * Trials, workshops and summer practice labs are separate and may still be 30 minutes.
 */
const ASSESSMENT_COPY_FILES = [
  'src/app/llms.txt/route.ts',
  'src/app/[locale]/book-assessment/BookAssessmentPageClient.tsx',
  'src/app/[locale]/book-assessment/layout.tsx',
  'src/app/[locale]/book-assessment/page.tsx',
  'src/app/api/knowledge-base/route.ts',
  'src/components/MiddleSchoolTutoringPage.tsx',
  'src/components/ElementaryMathPage.tsx',
  'src/components/sections/Hero.tsx',
  'src/components/sections/home/HomeHero.tsx',
  'src/components/sections/home/HomeCampsStrip.tsx',
  'src/components/chatbot/forms/ChatAssessmentIntakeAgent.tsx',
  'src/components/resources/BackToSchoolNightParentQuestionsPage.tsx',
  'src/components/form-thank-you/ParentOrientationVideo.tsx',
  'src/components/courses/MathTrialSection.tsx',
  'src/lib/siteProof.ts',
  'src/lib/elementary-english-copy.ts',
  'src/lib/schema/middle-school-tutoring-faqs.ts',
  'src/lib/schema/workshop-calendar-faqs.ts',
  'src/lib/schema/elementary-math-faqs.ts',
  'src/lib/schema/course-hub-jsonld-faqs.ts',
  'src/lib/seo/metadataConfig.ts',
  'src/data/resources/why-growwise-copy.ts',
]

const OLD_LENGTH = /30[- ]min(ute)?s?\b[^.\n]{0,40}(assessment|readiness)|(assessment|gap)[^.\n]{0,40}\b30 minutes|Free · 30 minutes/i

function read(path: string): string {
  return readFileSync(join(process.cwd(), path), 'utf8')
}

describe('free assessment length wording', () => {
  test.each(ASSESSMENT_COPY_FILES)('%s does not describe a 30-minute assessment', (path) => {
    expect(read(path)).not.toMatch(OLD_LENGTH)
  })

  test('the booking page offers the free 40-minute assessment', () => {
    const page = read('src/app/[locale]/book-assessment/BookAssessmentPageClient.tsx')
    expect(page).toContain("const DEFAULT_ASSESSMENT_TYPE = 'Free 40-Minute Assessment'")
    expect(page).toContain('Free · 40 minutes · Grades 3–12')
  })
})
