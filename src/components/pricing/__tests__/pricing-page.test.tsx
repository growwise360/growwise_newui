import { fireEvent, render, screen, within } from '@testing-library/react'
import PricingPage, { generateMetadata } from '@/app/[locale]/pricing/page'
import { PricingCalculator } from '@/components/pricing/PricingCalculator'
import { publicPath } from '@/lib/publicPath'

async function renderPage(format?: string, extra: { subject?: string; band?: string } = {}) {
  const ui = await PricingPage({
    params: Promise.resolve({ locale: 'en' }),
    searchParams: Promise.resolve({ ...(format ? { format } : {}), ...extra }),
  })
  return render(ui)
}

function choose(group: string, option: string) {
  fireEvent.click(within(screen.getByRole('group', { name: group })).getByRole('button', { name: option }))
}

function pressed(group: string): string {
  const button = within(screen.getByRole('group', { name: group }))
    .getAllByRole('button')
    .find((b) => b.getAttribute('aria-pressed') === 'true')
  return button?.textContent ?? ''
}

describe('/pricing page', () => {
  it('opens on Math · Middle 6–8 · Core, in person, 9 months upfront, with the design totals', async () => {
    await renderPage()
    expect(pressed('Format')).toBe('In person, Dublin')
    expect(screen.getByTestId('pricing-monthly')).toHaveTextContent('$349')
    expect(screen.getByRole('heading', { name: 'Your 9-month plan, paid upfront' })).toBeInTheDocument()
    expect(screen.getByTestId('stack-classes')).toHaveTextContent('36 live small-group classes')
    expect(screen.getByTestId('total-value')).toHaveTextContent('$3,495')
    expect(screen.getByTestId('total-pay')).toHaveTextContent('$3,141')
    expect(screen.getByTestId('total-included')).toHaveTextContent('Pay upfront: save $99 + get 3 one-on-one sessions ($255 value)')
    expect(screen.getByTestId('total-value')).toHaveTextContent('$3,495 in value')
    expect(screen.getByText('36 live classes + everything above')).toBeInTheDocument()
    expect(screen.getByText('What You Get')).toBeInTheDocument()
    expect(screen.queryByText('Value Stack')).not.toBeInTheDocument()
  })

  it('opens on Live online from ?format=online, at the same price', async () => {
    await renderPage('online')
    expect(pressed('Format')).toBe('Live online')
    expect(screen.getByTestId('pricing-monthly')).toHaveTextContent('$349')
    expect(screen.queryByText(/same price (in person|online)$/)).not.toBeInTheDocument()
  })

  it('preselects subject and grade band from ?subject=&band= (email and thank-you links)', async () => {
    await renderPage(undefined, { subject: 'english', band: 'elementary' })
    expect(pressed('Subject')).toBe('English')
    expect(pressed('Grade')).toBe('Elementary 3–5')
    expect(pressed('Level')).toBe('Core')
    expect(screen.getByRole('heading', { name: 'Your 9-month plan, paid upfront' })).toBeInTheDocument()
  })

  it('keeps ?format=online working with ?band=, and ignores unknown values', async () => {
    await renderPage('online', { band: 'high' })
    expect(pressed('Format')).toBe('Live online')
    expect(pressed('Grade')).toBe('High school 9–12')
    expect(pressed('Subject')).toBe('Math')
  })

  it('falls back to Math · Middle for unknown subject or band', async () => {
    await renderPage(undefined, { subject: 'science', band: 'college' })
    expect(pressed('Subject')).toBe('Math')
    expect(pressed('Grade')).toBe('Middle 6–8')
    expect(screen.getByTestId('pricing-monthly')).toHaveTextContent('$349')
  })

  it('lists the Omnix360 parent dashboard as included', async () => {
    await renderPage()
    const row = screen.getByTestId('stack-omnix360')
    expect(row).toHaveTextContent('Omnix360 parent dashboard')
    expect(row).toHaveTextContent('Every topic mastered and every gap, updated continuously.')
    expect(row).toHaveTextContent('Included')
    expect(screen.queryByText(/parent portal/)).not.toBeInTheDocument()
  })

  it('Omnix360 in the Value Stack jumps to the Omnix360 section below it', async () => {
    await renderPage()
    const jump = within(screen.getByTestId('stack-omnix360')).getByRole('link', { name: 'Omnix360' })
    expect(jump).toHaveAttribute('href', '#omnix360')
    const section = screen.getByTestId('omnix360-section')
    expect(section).toHaveAttribute('id', 'omnix360')
    const stack = screen.getByRole('heading', { name: 'Your 9-month plan, paid upfront' })
    expect(stack.compareDocumentPosition(section) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('Omnix360 section: links to the app, compares four points, uses "Parent Dashboard"', async () => {
    await renderPage()
    const section = screen.getByTestId('omnix360-section')
    const appLinks = within(section).getAllByRole('link', { name: 'Omnix360' })
    expect(appLinks.length).toBeGreaterThan(0)
    for (const link of appLinks) {
      expect(link).toHaveAttribute('href', 'https://omnix.thegrowwise.com')
      expect(link).toHaveAttribute('target', '_blank')
      expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    }
    expect(within(section).getByRole('heading', { name: 'See where your child stands from month one' })).toBeInTheDocument()
    expect(section).toHaveTextContent('Parent Dashboard')
    expect(section).not.toHaveTextContent(/parent portal/i)
    expect(section).not.toHaveTextContent(/sample/i)
    expect(section).toHaveTextContent('Dhrit · Grade 6')
    expect(within(section).getByTestId('omnix360-student-photo').getAttribute('src')).toContain('student-avatar.webp')
    expect(within(section).getByTestId('omnix360-logo')).toHaveTextContent('Omnix360')
    const table = within(section).getByRole('table', { name: 'Most tutoring vs GrowWise + Omnix360' })
    const rows = within(table).getAllByRole('row').slice(1).map((row) => within(row).getAllByRole('cell').map((c) => c.textContent))
    expect(rows).toEqual([
      ['Vague "doing fine" updates months later', 'Live progress and quiz results any time'],
      ['Packets or rotating tutors', 'Real teacher leading a small group of 6–8'],
      ['Missed topics quietly pile up', 'AI spots weak topics; teacher fixes them'],
      ['Guessing if sessions are working', 'Clear topic-by-topic mastery tracking'],
    ])
  })

  it('shows the same price for every class in both formats', async () => {
    await renderPage()
    for (const format of ['In person, Dublin', 'Live online']) {
      choose('Format', format)
      choose('Grade', 'High school 9–12')
      choose('Subject', 'Math')
      choose('Level', 'Advanced')
      expect(screen.getByTestId('pricing-monthly')).toHaveTextContent('$459')
      choose('Subject', 'English')
      expect(screen.getByTestId('pricing-monthly')).toHaveTextContent('$325')
    }
  })

  it('disables Advanced for elementary and falls back to Core', async () => {
    await renderPage()
    choose('Level', 'Advanced')
    choose('Grade', 'Elementary 3–5')
    const advanced = within(screen.getByRole('group', { name: 'Level' })).getByRole('button', { name: 'Advanced' })
    expect(advanced).toBeDisabled()
    expect(pressed('Level')).toBe('Core')
    expect(screen.getByText('Advanced pathways start in middle school')).toBeInTheDocument()
    expect(screen.getByTestId('pricing-monthly')).toHaveTextContent('$295')
    expect(screen.getByTestId('stack-classes')).toHaveTextContent('72 live small-group classes')
  })

  it.each([
    ['3 months, pay upfront', 'Pay upfront: save $99 + get 1 one-on-one session ($85 value)'],
    ['6 months, pay upfront', 'Pay upfront: save $99 + get 2 one-on-one sessions ($170 value)'],
  ])('%s shows its own upfront line', async (planName, line) => {
    await renderPage()
    fireEvent.click(screen.getByRole('button', { name: new RegExp(`^${planName}`) }))
    expect(screen.getByTestId('total-included')).toHaveTextContent(line)
  })

  it('two payments: pay today is half + $99, no one-on-one sessions or waived fee', async () => {
    await renderPage()
    choose('Grade', 'Elementary 3–5')
    fireEvent.click(screen.getByRole('button', { name: /^3 months in 2 payments/ }))
    expect(screen.getByText('You pay today')).toBeInTheDocument()
    expect(screen.getByTestId('total-pay')).toHaveTextContent('$541.50')
    expect(screen.getByTestId('total-pay-detail')).toHaveTextContent('then $442.50 on day 45')
    expect(screen.queryByTestId('total-included')).not.toBeInTheDocument()
    expect(screen.getByTestId('total-pay-detail')).toHaveTextContent('No one-on-one sessions · $99 enrollment fee')
    expect(screen.queryByTestId('stack-one-on-one')).not.toBeInTheDocument()
    expect(screen.queryByTestId('stack-fee')).not.toBeInTheDocument()
  })

  it('shows finals exam prep for high school Math only', async () => {
    await renderPage()
    expect(screen.queryByTestId('stack-finals')).not.toBeInTheDocument()
    choose('Grade', 'High school 9–12')
    expect(screen.getByTestId('stack-finals')).toHaveTextContent('For IM2 and high school math')
    choose('Subject', 'English')
    expect(screen.queryByTestId('stack-finals')).not.toBeInTheDocument()
  })

  it('sends the chosen class and plan to the assessment without a grade param', async () => {
    await renderPage()
    choose('Format', 'Live online')
    choose('Grade', 'High school 9–12')
    fireEvent.click(screen.getByRole('button', { name: /^6 months, pay upfront/ }))
    // Same link from the "You pay" card and the bottom call to action.
    const hrefs = screen.getAllByRole('link', { name: 'Book a free assessment' }).map((a) => a.getAttribute('href') ?? '')
    expect(hrefs).toHaveLength(2)
    expect(new Set(hrefs).size).toBe(1)
    const href = hrefs[0]
    const url = new URL(href, 'https://growwiseschool.org')
    expect(url.pathname).toBe(publicPath('/book-assessment', 'en'))
    expect(url.searchParams.get('package')).toBe('Live online · Math · High school 9–12 · Core · 6 months, pay upfront')
    expect(url.searchParams.has('grade')).toBe(false)
  })

  it('has no trial, no discount wording and no placeholders', async () => {
    const { container } = await renderPage('online')
    const text = container.textContent ?? ''
    // The only "save" allowed is the waived $99 fee on upfront plans (owner's wording, 2026-12-14).
    const withoutUpfrontLine = text.replace(/Pay upfront: save \$99 \+ get \d one-on-one sessions? \(\$\d+ value\)/g, '')
    expect(withoutUpfrontLine).not.toMatch(/trial|discount|\bsav(e|es|ing|ings)\b|%\s*off|\bcredits?\b|\bbundles?\b|coupon/i)
    expect(text).not.toMatch(/\[[A-Z +]+\]/)
    expect(text).toContain('No refunds and no proration')
    expect(text).toContain('Bank (ACH) payment only')
  })

  it('shows the three Google reviews about tutoring, with short names', async () => {
    await renderPage()
    const reviews = within(screen.getByRole('region', { name: 'What Dublin parents say' })).getAllByRole('article')
    expect(reviews.map((r) => within(r).getByText(/\.$/, { selector: 'span' }).textContent)).toEqual(['Manushi T.', 'Manmeet B.', 'Mumtaz S.'])
    expect(reviews[0]).toHaveTextContent('real confidence in math')
    expect(screen.queryByText(/python|roblox/i)).not.toBeInTheDocument()
    const google = screen.getByRole('link', { name: /Read all reviews on Google/ })
    expect(google).toHaveAttribute('href', 'https://g.page/r/CVWpF43c1XpfEAE/review')
    expect(google).toHaveAttribute('target', '_blank')
    expect(google).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('renders the reviews slot between the value stack and the call to action', () => {
    render(<PricingCalculator locale="en" initialFormat="in-person" reviews={<section aria-label="slot" />} />)
    const regions = screen.getAllByRole('region').map((r) => r.getAttribute('aria-label') ?? r.getAttribute('aria-labelledby'))
    expect(regions.indexOf('slot')).toBeGreaterThan(regions.indexOf('value-stack-title'))
    expect(regions.indexOf('slot')).toBeLessThan(regions.indexOf('pricing-cta-title'))
  })
})

describe('/pricing metadata', () => {
  it('is indexable with a canonical URL and short title and description', async () => {
    const meta = await generateMetadata({ params: Promise.resolve({ locale: 'en' }) })
    expect(meta.robots).toBeUndefined()
    expect(String(meta.alternates?.canonical)).toMatch(/^https:\/\/growwiseschool\.org\/pricing$/)
    expect(String(meta.title).length).toBeLessThanOrEqual(60)
    expect(String(meta.description).length).toBeLessThanOrEqual(150)
    expect(String(meta.description)).not.toMatch(/\$/)
  })
})
