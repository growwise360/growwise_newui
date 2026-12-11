import { Metadata } from 'next'
import FAQSchema from '@/components/schema/FAQSchema'
import { BOOK_ASSESSMENT_FAQ_JSONLD } from '@/lib/schema/course-hub-jsonld-faqs'
import { generateMetadataFromPath } from '@/lib/seo/metadata'
import { generateBreadcrumbSchema } from '@/lib/seo/structuredData'
import { getCanonicalSiteUrl } from '@/lib/seo/siteUrl'
import { absoluteSiteUrl } from '@/lib/publicPath'
import { CONTACT_INFO } from '@/lib/constants'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const metadata = generateMetadataFromPath('/book-assessment', locale)
  return metadata || { title: 'Request Readiness Assessment | GrowWise', description: 'Request your free 30-minute GrowWise readiness assessment' }
}

export default async function BookAssessmentLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const baseUrl = getCanonicalSiteUrl()
  const pageUrl = absoluteSiteUrl('/book-assessment', locale, baseUrl)

  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': absoluteSiteUrl('/book-assessment#service', locale, baseUrl),
    name: 'GrowWise Readiness Assessment',
    description:
      "Request a free 30-minute GrowWise readiness assessment in Dublin, CA. We identify your child's skill gap and provide a brief written next-step plan with no enrollment pressure.",
    serviceType: 'Academic Readiness Assessment',
    provider: {
      '@type': 'EducationalOrganization',
      name: 'GrowWise',
      url: baseUrl,
      telephone: CONTACT_INFO.phone,
      address: {
        '@type': 'PostalAddress',
        streetAddress: CONTACT_INFO.street,
        addressLocality: 'Dublin',
        addressRegion: 'CA',
        postalCode: CONTACT_INFO.zipCode,
        addressCountry: 'US',
      },
    },
    areaServed: [
      { '@type': 'City', name: 'Dublin' },
      { '@type': 'City', name: 'Pleasanton' },
      { '@type': 'City', name: 'San Ramon' },
      { '@type': 'City', name: 'Livermore' },
    ],
    offers: [
      {
        '@type': 'Offer',
        name: 'Free 30-Minute Assessment',
        price: '0',
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock',
        url: pageUrl,
        description: 'Free 30-minute readiness assessment for Grades 3–12 with a brief written next-step plan',
      },
      {
        '@type': 'Offer',
        name: 'Full Diagnostic',
        // The $49 diagnostic price stays public (only camp prices are hidden).
        price: '49',
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock',
        url: pageUrl,
        description: '60-minute diagnostic with gap analysis, mistake-pattern review, written report, and learning plan',
      },
    ],
    url: pageUrl,
  }
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: 'Home', url: absoluteSiteUrl('/', locale, baseUrl) },
    { name: 'Request Assessment', url: pageUrl },
  ])

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <FAQSchema faqs={BOOK_ASSESSMENT_FAQ_JSONLD} />
      {children}
    </>
  )
}
