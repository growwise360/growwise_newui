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

  it('keeps unconfirmed credits and upfront discount out of the active "Ways to save" offers', async () => {
    await renderPage()
    const savings = screen.getByRole('heading', { level: 2, name: 'Ways to save' }).closest('section')
    const pending = screen.getByRole('heading', { level: 2, name: /not yet available/i }).closest('section')
    expect(savings).not.toBeNull()
    expect(pending).not.toBeNull()
    expect(within(savings as HTMLElement).queryByRole('heading', { name: 'Purchase credits' })).toBeNull()
    expect(within(savings as HTMLElement).queryByRole('heading', { name: 'Pay the term upfront' })).toBeNull()
    expect(within(pending as HTMLElement).getByRole('heading', { name: 'Purchase credits' })).toBeInTheDocument()
    expect(within(pending as HTMLElement).getByRole('heading', { name: 'Pay the term upfront' })).toBeInTheDocument()
  })

  it('keeps the bottom inquiry CTA intact', async () => {
    await renderPage()
    const links = screen.getAllByRole('link', { name: 'Request a free assessment' })
    expect(links.some((a) => a.getAttribute('href') === publicPath('/book-assessment', 'en'))).toBe(true)
  })
})
