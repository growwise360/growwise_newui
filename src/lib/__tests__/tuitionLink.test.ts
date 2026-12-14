import { describe, expect, it } from '@jest/globals'
import { formatUsd, monthlyPrice } from '@/config/class-prices'
import { gradeBandFor, tuitionLinkFor, tuitionLinkFromQuery, tuitionQueryFor } from '@/lib/tuitionLink'

const core = (subject: 'math' | 'english', band: 'elementary' | 'middle' | 'high') =>
  formatUsd(monthlyPrice(subject, band, 'core') ?? 0)

describe('tuition link for the assessment email and thank-you page', () => {
  it.each([
    [3, 'elementary'], [5, 'elementary'], [6, 'middle'], [8, 'middle'], [9, 'high'], [12, 'high'],
  ] as const)('Grade %i is in the %s band', (grade, band) => {
    expect(gradeBandFor(grade)).toBe(band)
  })

  it('English Grade 4: link and the Core price from class-prices', () => {
    const link = tuitionLinkFor('English', 'Grade 4')
    expect(link?.path).toBe('/pricing?subject=english&band=elementary')
    expect(link?.label).toBe('See tuition for English, Grade 4 →')
    expect(link?.priceLine).toBe(`Classes start at ${core('english', 'elementary')}/month for English, Grades 3–5. Your child's level is set at the assessment.`)
  })

  it('Math Grade 10 links to the high school Math price', () => {
    const link = tuitionLinkFor('Math', 'Grade 10')
    expect(link?.path).toBe('/pricing?subject=math&band=high')
    expect(link?.priceLine).toContain(`${core('math', 'high')}/month for Math, Grades 9–12`)
  })

  it('Both shows one price per subject, never a combined price', () => {
    const link = tuitionLinkFor('Both', 'Grade 7')
    expect(link?.path).toBe('/pricing?band=middle')
    expect(link?.label).toBe('See tuition for Math and English, Grade 7 →')
    expect(link?.priceLine).toContain(`${core('math', 'middle')} for Math and ${core('english', 'middle')} for English per month, Grade 7`)
  })

  it.each(['SAT/PSAT', 'ACT', 'science', 'Robotics', ''])('no link for %p (not on /pricing)', (subject) => {
    expect(tuitionLinkFor(subject, 'Grade 7')).toBeNull()
    expect(tuitionQueryFor(subject, 'Grade 7').toString()).toBe('')
  })

  it('no link for a missing or out-of-range grade', () => {
    expect(tuitionLinkFor('Math', '')).toBeNull()
    expect(tuitionLinkFor('Math', 'Grade 2')).toBeNull()
  })

  it('thank-you query carries only subject and band, and round-trips to the same link', () => {
    const query = tuitionQueryFor('English', 'Grade 4')
    expect(Object.fromEntries(query)).toEqual({ subject: 'english', band: 'elementary' })
    const link = tuitionLinkFromQuery(query.get('subject') ?? undefined, query.get('band') ?? undefined)
    expect(link.path).toBe('/pricing?subject=english&band=elementary')
  })

  it('thank-you falls back to a plain /pricing link for unknown values', () => {
    expect(tuitionLinkFromQuery('<script>', 'college').path).toBe('/pricing')
    expect(tuitionLinkFromQuery(undefined, 'high').path).toBe('/pricing?band=high')
  })

  it('never uses pricing sales words', () => {
    const lines = [tuitionLinkFor('Both', 'Grade 7'), tuitionLinkFor('Math', 'Grade 10'), tuitionLinkFromQuery(undefined, undefined)]
      .map((l) => `${l?.label} ${l?.priceLine}`)
      .join(' ')
    expect(lines).not.toMatch(/discount|save|% off|bonus/i)
  })
})
