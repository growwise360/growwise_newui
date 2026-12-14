import type { Metadata } from 'next'
import { PricingCalculator } from '@/components/pricing/PricingCalculator'
import type { ClassFormat, ClassSubject, GradeBand } from '@/config/class-prices'
import { absoluteSiteUrl } from '@/lib/publicPath'
import { getCanonicalSiteUrl } from '@/lib/seo/siteUrl'
import { GOOGLE_REVIEWS_URL, PRICING_GOOGLE_REVIEWS } from '@/data/pricing-google-reviews'
import { PriceTableSection, PricingFaqSection } from '@/components/pricing/PricingFactsSections'
import FAQSchema from '@/components/schema/FAQSchema'
import { generateBreadcrumbSchema } from '@/lib/seo/structuredData'
import { PRICE_ROWS, PRICING_FAQS } from '@/lib/pricingFacts'

const TITLE = 'Math & English Tuition & Prices, Grades 3–12 | GrowWise'
const DESCRIPTION =
  'Monthly tuition for live small-group Math and English classes in Dublin, CA or online. Same price either way. Start with a free assessment.'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const canonical = absoluteSiteUrl('/pricing', locale, getCanonicalSiteUrl())
  return {
    title: TITLE,
    description: DESCRIPTION,
    alternates: { canonical },
    openGraph: {
      title: TITLE,
      description: DESCRIPTION,
      url: canonical,
      type: 'website',
      images: [{ url: `${getCanonicalSiteUrl()}/og-image.jpg`, width: 1200, height: 630, alt: 'GrowWise Math and English tuition' }],
    },
  }
}

function ParentReviews() {
  const reviews = PRICING_GOOGLE_REVIEWS
  return (
    <section aria-labelledby="parent-reviews-title" className="flex flex-col gap-6 rounded-2xl border border-[#CBD5E1] bg-white p-6 shadow-sm lg:p-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <h2 id="parent-reviews-title" className="text-2xl font-extrabold tracking-tight text-[#1F396D]">What Dublin parents say</h2>
        <a
          href={GOOGLE_REVIEWS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 text-sm font-semibold text-[#1F396D] underline-offset-4 transition-colors hover:text-[#B84A17] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F396D]"
        >
          Read all reviews on Google →<span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
      <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-3">
        {reviews.map((review) => (
          <article key={review.name} className="flex flex-col justify-between gap-4 rounded-xl border border-[#CBD5E1] bg-[#F5F7FB] p-5">
            <p className="text-sm leading-relaxed text-[#0F172A]">&ldquo;{review.quote}&rdquo;</p>
            <div className="flex flex-col gap-0.5 border-t border-[#CBD5E1] pt-2">
              <span className="text-sm font-bold text-[#1F396D]">{review.name}</span>
              <span className="text-xs text-[#475569]">5-star Google review</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

interface PricingPageProps {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ format?: string | string[]; subject?: string | string[]; band?: string | string[] }>
}

export default async function PricingPage({ params, searchParams }: PricingPageProps) {
  const { locale } = await params
  const { format, subject, band } = await searchParams
  const initialFormat: ClassFormat = format === 'online' ? 'online' : 'in-person'
  // Unknown values are ignored (defaults: Math, Middle 6–8).
  const initialSubject: ClassSubject | undefined = subject === 'math' || subject === 'english' ? subject : undefined
  const initialBand: GradeBand | undefined = band === 'elementary' || band === 'middle' || band === 'high' ? band : undefined

  const site = getCanonicalSiteUrl()
  const pricingUrl = absoluteSiteUrl('/pricing', locale, site)
  // Service + one Offer per class and level, with the real monthly price (USD, per month).
  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'Live small-group Math and English classes, Grades 3–12',
    serviceType: 'Tutoring',
    url: pricingUrl,
    areaServed: ['Dublin, CA', 'United States'],
    provider: { '@type': 'EducationalOrganization', name: 'GrowWise School', url: site },
    offers: PRICE_ROWS.flatMap((row) =>
      (row.advanced === null || row.advanced === row.core
        ? [{ level: '', price: row.core }]
        : [{ level: ' · Core', price: row.core }, { level: ' · Advanced', price: row.advanced }]
      ).map(({ level, price }) => ({
        '@type': 'Offer',
        name: `${row.subjectLabel} · ${row.bandLabel}${level}`,
        url: pricingUrl,
        priceCurrency: 'USD',
        price,
        priceSpecification: { '@type': 'UnitPriceSpecification', price, priceCurrency: 'USD', unitText: 'MONTH' },
      })),
    ),
  }
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: 'Home', url: absoluteSiteUrl('/', locale, site) },
    { name: 'Tuition', url: pricingUrl },
  ])

  return (
    <div className="bg-[#F5F7FB] text-[#0F172A]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <FAQSchema faqs={[...PRICING_FAQS]} />
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-6 px-5 py-6 lg:px-8 lg:py-8">
        <section className="mx-auto flex max-w-3xl flex-col items-center gap-2.5 text-center">
          {/* H1 carries the search terms; the big tagline below keeps the same look. */}
          <h1 className="text-xs font-bold uppercase tracking-wider text-[#B84A17]">Math &amp; English tuition · Grades 3–12 · Live online or in Dublin, CA</h1>
          <p className="text-balance text-3xl font-extrabold leading-tight tracking-tight text-[#1F396D] lg:text-5xl">Real Classroom. Real Teaching.</p>
          <p className="text-balance text-lg font-bold text-[#1F396D] lg:text-2xl">Your child needs a class with an expert teacher, not a packet.</p>
          <p className="max-w-2xl text-pretty text-base text-[#475569] lg:text-lg">
            Live small-group classes, the Omnix360 parent dashboard with live progress, homework support and one-on-one time with the teacher.
          </p>
        </section>

        <PricingCalculator locale={locale} initialFormat={initialFormat} initialSubject={initialSubject} initialBand={initialBand} reviews={<ParentReviews />} />

        <PriceTableSection locale={locale} />

        <PricingFaqSection />

        <footer className="pb-4">
          <p className="max-w-4xl text-xs leading-relaxed text-[#475569]">
            One-on-one sessions are for the enrolled student and must be used within the term. No make-up classes; students can book group homework support for the same subject instead (up to 3 a month). Bank (ACH) payment only. No refunds and no proration. Nothing renews automatically; before your term ends, we&apos;ll send you an offer to continue.
          </p>
        </footer>
      </div>
    </div>
  )
}
