import { render, screen, within } from '@testing-library/react'
import PricingPage, { generateMetadata } from '@/app/[locale]/pricing/page'
import { ENROLLMENT_FEE, formatUsd, monthlyPrice } from '@/config/class-prices'
import { FULL_DIAGNOSTIC_PRICE, PRICE_ROWS, PRICING_FAQS, llmsTuitionLines } from '@/lib/pricingFacts'
import { publicPath } from '@/lib/publicPath'

interface JsonLdNode {
  '@type'?: string
  [key: string]: unknown
}

async function renderPage() {
  const ui = await PricingPage({ params: Promise.resolve({ locale: 'en' }), searchParams: Promise.resolve({}) })
  return render(ui)
}

function jsonLd(container: HTMLElement): JsonLdNode[] {
  return Array.from(container.querySelectorAll('script[type="application/ld+json"]')).map(
    (node) => JSON.parse(node.textContent ?? '{}') as JsonLdNode,
  )
}

function schemaOf(container: HTMLElement, type: string): JsonLdNode {
  const node = jsonLd(container).find((item) => item['@type'] === type)
  if (!node) throw new Error(`No ${type} JSON-LD on /pricing`)
  return node
}

describe('pricing facts', () => {
  it('has one row per subject and band, with prices taken from class-prices', () => {
    expect(PRICE_ROWS).toHaveLength(6)
    for (const row of PRICE_ROWS) {
      expect(row.core).toBe(monthlyPrice(row.subject, row.band, 'core'))
      expect(row.advanced).toBe(monthlyPrice(row.subject, row.band, 'advanced'))
    }
  })

  it('never uses discount wording in the FAQ or llms.txt lines', () => {
    const text = [...PRICING_FAQS.flatMap((faq) => [faq.question, faq.answer]), ...llmsTuitionLines('https://x')].join(' ')
    expect(text).not.toMatch(/discount|\bsave|% off|bonus/i)
  })
})

describe('/pricing crawlable facts', () => {
  it('shows every monthly price in a table, with subjects linking to their hub pages', async () => {
    await renderPage()
    const table = screen.getByTestId('all-prices')
    expect(within(table).getByRole('heading', { name: 'All monthly prices' })).toBeInTheDocument()
    for (const row of PRICE_ROWS) {
      expect(table).toHaveTextContent(formatUsd(row.core))
      if (row.advanced !== null) expect(table).toHaveTextContent(formatUsd(row.advanced))
    }
    expect(table).toHaveTextContent('Not offered')
    expect(within(table).getAllByRole('link', { name: 'Math' })[0]).toHaveAttribute('href', publicPath('/academic/math', 'en'))
    expect(within(table).getAllByRole('link', { name: 'English' })[0]).toHaveAttribute('href', publicPath('/academic/english', 'en'))
  })

  it('shows the same FAQ that its FAQPage JSON-LD describes', async () => {
    const { container } = await renderPage()
    const faq = screen.getByTestId('pricing-faq')
    for (const item of PRICING_FAQS) {
      expect(within(faq).getByRole('heading', { name: item.question })).toBeInTheDocument()
      expect(faq).toHaveTextContent(item.answer)
    }
    const schema = schemaOf(container, 'FAQPage') as { mainEntity: Array<{ name: string; acceptedAnswer: { text: string } }> }
    expect(schema.mainEntity.map((q) => [q.name, q.acceptedAnswer.text])).toEqual(PRICING_FAQS.map((q) => [q.question, q.answer]))
  })

  it('answers the fee and assessment questions with the real numbers', async () => {
    await renderPage()
    const faq = screen.getByTestId('pricing-faq')
    expect(faq).toHaveTextContent(`one-time ${formatUsd(ENROLLMENT_FEE)} enrollment fee`)
    expect(faq).toHaveTextContent(`Full Diagnostic is ${formatUsd(FULL_DIAGNOSTIC_PRICE)}`)
    expect(faq).toHaveTextContent('same price')
  })

  it('describes the tuition as a Service with one monthly USD offer per price', async () => {
    const { container } = await renderPage()
    const service = schemaOf(container, 'Service') as {
      offers: Array<{ priceSpecification: { price: number; priceCurrency: string; unitText: string } }>
    }
    // Core and Advanced at the same price (English 6–12) is one offer.
    const prices = PRICE_ROWS.flatMap((row) =>
      row.advanced === null || row.advanced === row.core ? [row.core] : [row.core, row.advanced],
    )
    expect(service.offers).toHaveLength(prices.length)
    expect(service.offers.map((offer) => offer.priceSpecification.price).sort()).toEqual([...prices].sort())
    for (const offer of service.offers) {
      expect(offer.priceSpecification).toMatchObject({ priceCurrency: 'USD', unitText: 'MONTH' })
    }
  })

  it('has a Home > Tuition breadcrumb', async () => {
    const { container } = await renderPage()
    const crumbs = schemaOf(container, 'BreadcrumbList') as { itemListElement: Array<{ name: string }> }
    expect(crumbs.itemListElement.map((item) => item.name)).toEqual(['Home', 'Tuition'])
  })

  it('has one H1 with the search terms and no nested main element', async () => {
    const { container } = await renderPage()
    const headings = screen.getAllByRole('heading', { level: 1 })
    expect(headings).toHaveLength(1)
    expect(headings[0]).toHaveTextContent('Math & English tuition · Grades 3–12 · Live online or in Dublin, CA')
    expect(container.querySelectorAll('main')).toHaveLength(0)
  })
})

describe('/pricing share metadata', () => {
  it('sets an og:image', async () => {
    const meta = await generateMetadata({ params: Promise.resolve({ locale: 'en' }) })
    const images = meta.openGraph?.images
    const first = Array.isArray(images) ? images[0] : images
    expect(first).toMatchObject({ url: 'https://growwiseschool.org/og-image.jpg', width: 1200, height: 630 })
  })
})
