import { describe, expect, it } from '@jest/globals'
import { readFileSync } from 'fs'
import { join } from 'path'
import { pricingLinkEmailHtml, pricingLinkEmailText, pricingPageEmailUrl } from '@/lib/emailPricingLink'
import { buildBulletinWelcomeEmail } from '@/lib/bulletin-welcome-email'

describe('pricing link in parent emails', () => {
  it('points to the live /pricing page with email UTM tags', () => {
    const url = new URL(pricingPageEmailUrl('enroll_inquiry_confirmation'))
    expect(url.origin).toBe('https://growwiseschool.org')
    expect(url.pathname).toBe('/pricing')
    expect(Object.fromEntries(url.searchParams)).toEqual({
      utm_source: 'email',
      utm_medium: 'email',
      utm_campaign: 'enroll_inquiry_confirmation',
    })
  })

  it('renders a "See class prices" button and a plain-text line', () => {
    expect(pricingLinkEmailHtml('x')).toMatch(/<a href="https:\/\/growwiseschool\.org\/pricing\?[^"]+"[^>]*>See class prices<\/a>/)
    expect(pricingLinkEmailText('x')).toContain('https://growwiseschool.org/pricing?')
  })

  it.each([
    ['enroll/route.ts', 'enroll_inquiry_confirmation', true],
    ['self-check/route.ts', 'self_check_report', false],
    ['webinar-workshop/route.ts', 'workshop_confirmation', true],
    ['program-recommendation/route.ts', 'program_request_confirmation', true],
    ['math-finals-practice/route.ts', 'math_finals_confirmation', true],
  ])('%s parent email includes the price link', (file, campaign, hasText) => {
    const source = readFileSync(join(process.cwd(), 'src/app/api', file), 'utf8')
    expect(source).toContain(`pricingLinkEmailHtml('${campaign}')`)
    if (hasText) expect(source).toContain(`pricingLinkEmailText('${campaign}')`)
  })

  it('assessment route uses the confirmation email with the tuition link', () => {
    const source = readFileSync(join(process.cwd(), 'src/app/api/assessment/route.ts'), 'utf8')
    expect(source).toContain('renderAssessmentConfirmationEmail(')
  })

  it('program request email no longer promises to send pricing later', () => {
    const source = readFileSync(join(process.cwd(), 'src/app/api/program-recommendation/route.ts'), 'utf8')
    expect(source).not.toMatch(/and current pricing within one business day/)
  })

  it('bulletin welcome email links to class prices', () => {
    const { html, text } = buildBulletinWelcomeEmail('https://growwiseschool.org')
    expect(html).toContain('See class prices')
    expect(html).toMatch(/growwiseschool\.org\/pricing\?/)
    expect(text).toMatch(/growwiseschool\.org\/pricing\?/)
  })

  it('summer camp emails do not get the class price link (camp prices stay hidden)', () => {
    for (const file of ['summer-camp-lottery/route.ts', 'summer-camp-summercamp/route.ts']) {
      expect(readFileSync(join(process.cwd(), 'src/app/api', file), 'utf8')).not.toContain('pricingLinkEmail')
    }
  })
})
