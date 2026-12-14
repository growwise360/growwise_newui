import { ELEMENTARY_MATH_VISIBLE_FAQS } from '@/lib/schema/elementary-math-faqs'
import { MIDDLE_SCHOOL_MATH_VISIBLE_FAQS } from '@/lib/schema/middle-school-math-faqs'
import { HS_MATH_VISIBLE_FAQS } from '@/lib/schema/high-school-math-faqs'

// GGW-53: classes are 3, 6 or 9-month packages with an enrollment fee that is
// waived for upfront payment. No "no registration fee", monthly-enrollment or
// cancel-anytime promises.
const OUTDATED = /no registration fee|July 2026|monthly enrollment|cancel anytime|month-to-month/i

describe('math FAQ package wording (GGW-53)', () => {
  const sets = [
    ['elementary', ELEMENTARY_MATH_VISIBLE_FAQS],
    ['middle school', MIDDLE_SCHOOL_MATH_VISIBLE_FAQS],
    ['high school', HS_MATH_VISIBLE_FAQS],
  ] as const

  it.each(sets)('%s FAQs make no monthly-enrollment or fee-free promise', (_band, faqs) => {
    for (const { question, answer } of faqs) {
      expect(`${question} ${answer}`).not.toMatch(OUTDATED)
    }
  })
})
