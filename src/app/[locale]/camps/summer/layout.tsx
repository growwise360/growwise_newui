/**
 * Summer camp hub JSON-LD: Event (only while Summer 2026 is current), BreadcrumbList, FAQPage, WebPage, ItemList (programs with detail URLs).
 * Site-wide org graph: root `app/layout.tsx` (`LocalBusinessSchema`) + `[locale]/layout.tsx` (`websiteSchema`).
 */
import { Metadata } from 'next';
import FAQSchema from '@/components/schema/FAQSchema';
import { generateMetadataFromPath } from '@/lib/seo/metadata';
import { getSummerHubVisibleFaqs } from '@/lib/schema/summer-hub-jsonld-faqs';
import { generateBreadcrumbSchema, generateWebPageJsonLd } from '@/lib/seo/structuredData';
import { absoluteSiteUrl } from '@/lib/publicPath';
import { getCanonicalSiteUrl } from '@/lib/seo/siteUrl';
import { isSummerCamp2026Past } from '@/lib/camps/cohort-status';
import {
  SUMMER_HUB_EVENT_DESCRIPTION,
  buildSummerHubCampItemListSchema,
  buildSummerHubEventSchema,
} from '@/lib/schema/camp-landing-jsonld';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const metadata = generateMetadataFromPath('/camps/summer', locale);
  return (
    metadata || {
      title: 'Summer Camp 2027 | GrowWise',
      description: 'Summer camp programs - Math, Coding, Robotics.',
    }
  );
}

export default async function SummerCampLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const baseUrl = getCanonicalSiteUrl();
  const summer2026Past = isSummerCamp2026Past();
  const summerEventDescription = summer2026Past
    ? 'Summer camps in Dublin, CA for Grades 3–12: Math, Robotics, Coding, AI, and game development. Summer 2027 dates and early-bird details coming soon.'
    : SUMMER_HUB_EVENT_DESCRIPTION;

  // The Event carries explicit 2026 dates. Once Summer 2026 is over (America/Los_Angeles) the page
  // is "Summer 2027 — coming soon"; no 2027 Event is published until dates are confirmed.
  const eventSchema = summer2026Past ? null : buildSummerHubEventSchema(locale);

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: 'Home', url: absoluteSiteUrl('/', locale, baseUrl) },
    { name: 'Camps', url: absoluteSiteUrl('/camps', locale, baseUrl) },
    { name: 'Summer Camp 2027', url: absoluteSiteUrl('/camps/summer', locale, baseUrl) },
  ]);

  const pageUrl = absoluteSiteUrl('/camps/summer', locale, baseUrl);
  const webPageSchema = generateWebPageJsonLd({
    name: 'Math, Robotics, Coding & AI Summer Camps Dublin CA | GrowWise',
    description: summerEventDescription,
    url: pageUrl,
  });

  const programItemListSchema = buildSummerHubCampItemListSchema(locale);

  return (
    <>
      {eventSchema ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(eventSchema) }}
        />
      ) : null}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <FAQSchema faqs={getSummerHubVisibleFaqs()} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }}
      />
      {programItemListSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(programItemListSchema) }}
        />
      )}
      {children}
    </>
  );
}
