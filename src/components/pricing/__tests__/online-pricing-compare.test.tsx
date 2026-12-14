import { fireEvent, render, screen, within } from '@testing-library/react'
import { ONLINE_CATALOG_CONFIG, formatOnlinePrice } from '@/config/online-pricing'
import { OnlinePricingTabs } from '@/components/pricing/OnlinePricingTabs'
import {
  LANE_PACKAGE_LABELS,
  TRIAL_PACKAGE_LABEL,
  getRecurringPlans,
  pricingInquiryHref,
} from '@/components/pricing/onlinePricingDisplay'
import PricingPage from '@/app/[locale]/pricing/page'
import { publicPath } from '@/lib/publicPath'

jest.mock('next-intl', () => ({ useLocale: () => 'en' }))

const RECURRING_MARKERS = /\/\s*mo\b|\/\s*month|per month|monthly/i

function expectedHref(bandId: (typeof ONLINE_CATALOG_CONFIG.bands)[number]['id'], packageLabel: string): string {
  const band = ONLINE_CATALOG_CONFIG.bands.find(({ id }) => id === bandId)!
  const params = new URLSearchParams({
    package: `${band.label} · ${packageLabel}`,
    utm_source: 'pricing',
    utm_medium: 'website',
    utm_campaign: 'online_catalog',
  })
  return `${publicPath('/book-assessment', 'en')}?${params.toString()}`
}

function openBand(label: string): HTMLElement {
  const tab = screen.getByRole('tab', { name: label })
  fireEvent.mouseDown(tab, { button: 0, ctrlKey: false })
  expect(tab).toHaveAttribute('aria-selected', 'true')
  return screen.getByRole('tabpanel')
}

describe('online pricing — term totals from the plan source', () => {
  const plans = getRecurringPlans()

  it('covers every recurring plan in ONLINE_CATALOG_CONFIG', () => {
    const expectedCount = ONLINE_CATALOG_CONFIG.bands.reduce((n, band) => n + 1 + (band.advanced === null ? 0 : 1), 0)
    expect(plans).toHaveLength(expectedCount)
  })

  it.each(getRecurringPlans().map((p) => [`${p.bandId}/${p.lane}`, p] as const))(
    '%s term total equals monthly rate × term length',
    (_name, plan) => {
      const band = ONLINE_CATALOG_CONFIG.bands.find((b) => b.id === plan.bandId)
      const sourceMonthly = plan.lane === 'core' ? band?.core : band?.advanced
      expect(plan.monthly).toBe(sourceMonthly)
      expect(plan.termMonths).toBe(ONLINE_CATALOG_CONFIG.termMonths)
      expect(plan.termTotal).toBe(plan.monthly * ONLINE_CATALOG_CONFIG.termMonths)
    },
  )
})

describe('OnlinePricingTabs rendering', () => {
  it('uses accessible tablist / tab / tabpanel roles for every grade band', () => {
    render(<OnlinePricingTabs />)
    expect(screen.getByRole('tablist', { name: 'Choose a grade band' })).toBeInTheDocument()
    expect(screen.getAllByRole('tab').map((t) => t.textContent)).toEqual(ONLINE_CATALOG_CONFIG.bands.map((b) => b.label))
  })

  it.each(ONLINE_CATALOG_CONFIG.bands.map((b) => [b.label, b] as const))('%s: renders monthly price, term length and computed term total', (label, band) => {
    render(<OnlinePricingTabs />)
    const panel = openBand(label)
    const recurringCards = Array.from(panel.querySelectorAll<HTMLElement>('[data-plan-kind="recurring"]'))
    const lanes = [band.core, band.advanced].filter((v): v is number => v !== null)
    expect(recurringCards).toHaveLength(lanes.length)
    recurringCards.forEach((card, i) => {
      const monthly = lanes[i]
      expect(card).toHaveTextContent(`${formatOnlinePrice(monthly)} / month per subject`)
      expect(card).toHaveTextContent(`${ONLINE_CATALOG_CONFIG.termMonths} months`)
      expect(within(card).getByTestId('term-total')).toHaveTextContent(formatOnlinePrice(monthly * ONLINE_CATALOG_CONFIG.termMonths))
    })
  })

  it.each(ONLINE_CATALOG_CONFIG.bands.map((b) => [b.label, b] as const))('%s: trial is a one-time price, never recurring', (label, band) => {
    render(<OnlinePricingTabs />)
    const panel = openBand(label)
    const trialCards = panel.querySelectorAll<HTMLElement>('[data-plan-kind="one-time"]')
    expect(trialCards).toHaveLength(1)
    const trial = trialCards[0]
    expect(trial).toHaveTextContent(`${formatOnlinePrice(band.trial)} one-time`)
    expect(trial.textContent ?? '').not.toMatch(RECURRING_MARKERS)
    expect(within(trial).queryByTestId('term-total')).toBeNull()
  })

  it.each(ONLINE_CATALOG_CONFIG.bands.map((b) => [b.label, b] as const))('%s: each package CTA points to the inquiry URL for that band + package', (label, band) => {
    render(<OnlinePricingTabs />)
    const panel = openBand(label)
    const hrefs = within(panel)
      .getAllByRole('link', { name: 'Request a free assessment' })
      .map((a) => a.getAttribute('href'))
    const expected = [
      expectedHref(band.id, TRIAL_PACKAGE_LABEL),
      expectedHref(band.id, LANE_PACKAGE_LABELS.core),
      ...(band.advanced === null ? [] : [expectedHref(band.id, LANE_PACKAGE_LABELS.advanced)]),
    ]
    expect(hrefs).toEqual(expected)
    hrefs.forEach((href) => expect(href).toMatch(/^\/book-assessment\?/))
    expect(pricingInquiryHref('en', band.id, LANE_PACKAGE_LABELS.core)).toBe(expectedHref(band.id, LANE_PACKAGE_LABELS.core))
  })
})

describe('/pricing page structure', () => {
  async function renderPage() {
    const ui = await PricingPage({ params: Promise.resolve({ locale: 'en' }) })
    return render(ui)
  }

  it('shows grade bands and prices before the five-step learning system', async () => {
    await renderPage()
    const pricingHeading = screen.getByRole('heading', { level: 2, name: 'Choose a grade band' })
    const processHeading = screen.getByRole('heading', { level: 2, name: 'A five-step learning system' })
    expect(pricingHeading.compareDocumentPosition(processHeading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    const tablist = screen.getByRole('tablist')
    expect(tablist.compareDocumentPosition(processHeading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('does not show credits or the upfront-term discount anywhere on the page (GGW-53)', async () => {
    const { container } = await renderPage()
    expect(screen.queryByRole('heading', { name: 'Ways to save' })).toBeNull()
    expect(screen.queryByRole('heading', { name: 'Purchase credits' })).toBeNull()
    expect(screen.queryByRole('heading', { name: 'Pay the term upfront' })).toBeNull()
    expect(screen.queryByRole('heading', { name: /not yet available/i })).toBeNull()
    expect(container.textContent ?? '').not.toMatch(/purchase credits|upfront|discount/i)
  })

  it('has no savings section, bundle prices, homework add-on or discount wording, FAQ included', async () => {
    const { container } = await renderPage()
    const text = container.textContent ?? ''
    expect(screen.queryByRole('heading', { name: /ways to save|subject bundles|homework help/i })).toBeNull()
    expect(text).not.toMatch(/ways to save|discount|\bsav(e|es|ing|ings)\b|%\s*off|\bcredits?\b|\bbundles?\b|trial month|homework help/i)
    // Former subject-bundle prices must not come back.
    for (const price of [587, 627, 667, 697, 717, 737, 787, 987, 1027, 1067, 1117, 1317, 1357, 1397, 1447, 1487]) {
      expect(text).not.toContain('$' + String(price))
      expect(text).not.toContain('$' + price.toLocaleString('en-US'))
    }
  })

  it('keeps the currency FAQ and calls the trial a four-week trial', async () => {
    const { container } = await renderPage()
    expect(screen.getByText('What currency are the prices in?')).toBeInTheDocument()
    expect(screen.getByText('What happens during the four-week trial?')).toBeInTheDocument()
    expect(container.textContent ?? '').not.toMatch(/trial month/i)
  })

  it('explains each of the five learning steps in one line', async () => {
    await renderPage()
    const list = screen.getByRole('heading', { level: 2, name: 'A five-step learning system' }).parentElement!.querySelector('ol')!
    const steps = within(list).getAllByRole('listitem').map((li) => li.textContent)
    expect(steps).toEqual([
      '01AssessmentPlaces your child at the right level',
      `02Live class${ONLINE_CATALOG_CONFIG.weeklyClassMinutes} minutes, weekly`,
      '03Gap lessonsMade for each weak topic',
      '04ReteachMissed topics taught again',
      '05Parent dashboardProgress and monthly report',
    ])
  })

  it('plan table uses check icons, not "Yes", and the trial row says what is included', async () => {
    await renderPage()
    const table = screen.getByRole('table')
    expect(within(table).queryByText('Yes')).toBeNull()
    expect(within(table).getAllByText('Included').length).toBeGreaterThanOrEqual(7)
    const trialRow = within(table).getByRole('rowheader', { name: 'Four-week trial' }).closest('tr')!
    expect(trialRow).toHaveTextContent('Trial report')
    expect(trialRow.textContent ?? '').not.toMatch(/\bno\b|queued|paid plan/i)
    expect(screen.getByText('Class + trial report.')).toBeInTheDocument()
  })

  it('keeps the bottom inquiry CTA intact', async () => {
    await renderPage()
    const links = screen.getAllByRole('link', { name: 'Request a free assessment' })
    expect(links.some((a) => a.getAttribute('href') === publicPath('/book-assessment', 'en'))).toBe(true)
  })
})
