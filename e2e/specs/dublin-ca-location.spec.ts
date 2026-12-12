import { test, expect } from '@playwright/test'
import { findGraphNode, parseAllJsonLdOnPage } from '../helpers/jsonLdAudit'
import { localePath } from '../localePath'

test.describe('/dublin-ca location hub', () => {
  test('renders H1, program links, FAQ, and assessment CTA', async ({ page }) => {
    await page.goto(localePath('/dublin-ca'))

    await expect(page.locator('main h1')).toHaveCount(1)
    await expect(page.locator('main h1')).toHaveText('Grades 3–12 Tutoring & Coding Classes in Dublin, CA')

    const programHrefs = [
      '/academic/math',
      '/academic/english',
      '/coding',
      '/courses/sat-prep',
      '/steam/game-development',
      '/camps/summer',
    ]
    for (const href of programHrefs) {
      await expect(page.locator(`main a[href="${href}"]`).first()).toBeVisible()
    }

    await expect(page.locator('#faq')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Where is GrowWise located in Dublin, CA?' })).toBeVisible()

    await expect(page.getByRole('button', { name: 'Do you serve San Ramon families?' })).toBeVisible()

    await expect(page.getByRole('heading', { name: /Request a Free In-Person Assessment at our Dublin center/i })).toBeVisible()
    await expect(page.locator('main a[href="/book-assessment"]').first()).toBeVisible()
  })

  test('page graph points at the site-wide LocalBusiness organization', async ({ page }) => {
    await page.goto(localePath('/dublin-ca'))
    // The Dublin graph no longer repeats a LocalBusiness node; its WebPage is `about` the single
    // site-wide EducationalOrganization + LocalBusiness entity (c027e5e6c, SEO audit fixes).
    const webPage = await findGraphNode<{ about?: { '@id'?: string } }>(page, 'WebPage')
    expect(webPage?.about?.['@id']).toMatch(/#organization$/)

    const payloads = await parseAllJsonLdOnPage(page)
    const organization = payloads.find(
      (p): p is Record<string, unknown> =>
        !!p && typeof p === 'object' && String((p as Record<string, unknown>)['@id']).endsWith('#organization'),
    )
    expect(organization?.['@type']).toEqual(expect.arrayContaining(['LocalBusiness']))
    expect((organization?.address as { addressLocality?: string } | undefined)?.addressLocality).toBe('Dublin')
    expect(organization?.openingHours).toEqual(['Mo-Fr 09:00-19:00', 'Sa 10:00-16:00'])
  })
})
