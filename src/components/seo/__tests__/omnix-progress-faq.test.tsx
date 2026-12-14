import { render, screen } from '@testing-library/react'
import { FaqAnswerText } from '@/components/seo/FaqAnswerText'
import { VisibleCourseFAQ } from '@/components/seo/VisibleCourseFAQ'
import { MATH_HUB_COPY } from '@/lib/math-hub-copy'
import { OMNIX_PROGRESS_FAQ } from '@/lib/omnixProgressFaq'
import { ENGLISH_COURSE_MERGED_FAQ_JSONLD, ENGLISH_COURSE_VISIBLE_FAQS } from '@/lib/schema/course-hub-jsonld-faqs'
import { ELEMENTARY_ENGLISH_VISIBLE_FAQS } from '@/lib/schema/elementary-english-faqs'
import { ELEMENTARY_MATH_VISIBLE_FAQS } from '@/lib/schema/elementary-math-faqs'
import { HS_MATH_VISIBLE_FAQS } from '@/lib/schema/high-school-math-faqs'
import { MIDDLE_SCHOOL_MATH_VISIBLE_FAQS } from '@/lib/schema/middle-school-math-faqs'
import { generateFAQPageSchema } from '@/lib/seo/structuredData'

const ACADEMIC_FAQ_LISTS = {
  '/academic/math': MATH_HUB_COPY.faq.items,
  '/academic/math/elementary': ELEMENTARY_MATH_VISIBLE_FAQS,
  '/academic/math/middle-school': MIDDLE_SCHOOL_MATH_VISIBLE_FAQS,
  '/academic/math/high-school': HS_MATH_VISIBLE_FAQS,
  '/academic/english': ENGLISH_COURSE_VISIBLE_FAQS,
  '/academic/english/elementary': ELEMENTARY_ENGLISH_VISIBLE_FAQS,
}

describe('Omnix360 progress FAQ', () => {
  it('says students and parents see real-time progress in Omnix360', () => {
    expect(OMNIX_PROGRESS_FAQ.question).toBe("How can parents see their child's progress?")
    expect(OMNIX_PROGRESS_FAQ.answer).toBe(
      'Students and parents get access to the Omnix360 platform at omnix.thegrowwise.com to see real-time progress.',
    )
  })

  it.each(Object.entries(ACADEMIC_FAQ_LISTS))('is in the %s FAQ exactly once', (_path, faqs) => {
    expect(faqs.filter((faq) => faq.question === OMNIX_PROGRESS_FAQ.question)).toEqual([OMNIX_PROGRESS_FAQ])
  })

  it('is in the /academic/english FAQ JSON-LD', () => {
    const schema = generateFAQPageSchema(ENGLISH_COURSE_MERGED_FAQ_JSONLD) as { mainEntity: Array<{ name: string }> }
    expect(schema.mainEntity.map((q) => q.name)).toContain(OMNIX_PROGRESS_FAQ.question)
  })

  it('links the Omnix360 address in a new tab', () => {
    render(<FaqAnswerText text={OMNIX_PROGRESS_FAQ.answer} />)
    const link = screen.getByRole('link', { name: 'omnix.thegrowwise.com' })
    expect(link).toHaveAttribute('href', 'https://omnix.thegrowwise.com')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('leaves other answers as plain text', () => {
    const { container } = render(<FaqAnswerText text="No link here." />)
    expect(container.querySelector('a')).toBeNull()
    expect(container).toHaveTextContent('No link here.')
  })

  it('renders the link inside a visible course FAQ', () => {
    render(<VisibleCourseFAQ faqs={[OMNIX_PROGRESS_FAQ]} />)
    expect(screen.getByRole('heading', { name: OMNIX_PROGRESS_FAQ.question })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'omnix.thegrowwise.com' })).toBeInTheDocument()
  })
})
