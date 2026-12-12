import type { CampLandingPage } from '@/lib/camps/camp-types';
import { CONTACT_INFO } from '@/lib/constants';
import { absoluteSiteUrl } from '@/lib/publicPath';
import {
  generateBreadcrumbSchema,
  generateCourseSchema,
  generateEventSchema,
  generateItemListSchema,
} from '@/lib/seo/structuredData';
import { getCanonicalSiteUrl } from '@/lib/seo/siteUrl';
import {
  filterSummerCampHubPrograms,
  getDefaultSummerCampData,
  getMinimumPublishedSummerCampPriceUsd,
  isSummerCampApplicationsClosed,
  type Level,
  type Program,
} from '@/lib/summer-camp-data';
import { orderProgramsBySummerCampTrack } from '@/lib/summer-camp-program-groups';
import { getSummerCampProgramSeoLink } from '@/lib/summer-camp-seo-links';
import { isCohortPast, isSummerCamp2026Past } from '@/lib/camps/cohort-status';
import {
  SUMMER_CAMP_EVENT_END_ISO,
  SUMMER_CAMP_EVENT_START_ISO,
  formatCampWeekSlotHeading,
  formatOlympiadTier2SlotHeading,
  getMathOlympiadTier2IsoRange,
  getSummerCampWeekIsoRange,
} from '@/lib/summer-camp-week-calendar';

/** Maps `/camps/[slug]` landing pages to summer hub program ids. */
export const CAMP_SLUG_TO_PROGRAM_ID: Record<string, string> = {
  'ai-studio-dublin-ca': 'ai-entrepreneur',
  'game-development-camp-dublin-ca': 'roblox-in-person',
  'math-olympiad-camp-dublin-ca': 'math-olympiad',
  'robotics-camp-dublin-ca': 'robotics-camp',
  'robotics-full-day-dublin-ca': 'robotics-camp',
  'young-authors-camp-dublin-ca': 'young-authors',
};

const PT_OFFSET = '-08:00';
const IN_STOCK = 'https://schema.org/InStock';
const SOLD_OUT = 'https://schema.org/SoldOut';
const EVENT_SCHEDULED = 'https://schema.org/EventScheduled';
const OFFLINE_MODE = 'https://schema.org/OfflineEventAttendanceMode';

const CAMP_EVENT_IMAGE_BY_SLUG: Record<string, string> = {
  'ai-studio-dublin-ca': '/images/camps/banners/ai-entrepreneur-banner.webp',
  'game-development-camp-dublin-ca': '/images/camps/banners/roblox-banner.webp',
  'math-olympiad-camp-dublin-ca': '/images/camps/banners/olympiad-banner.webp',
  'robotics-camp-dublin-ca': '/images/camps/banners/robotics-banner.webp',
  'robotics-full-day-dublin-ca': '/images/camps/banners/robotics-banner.webp',
  'young-authors-camp-dublin-ca': '/images/camps/banners/young-authors-banner.webp',
};

function resolveCampEventImage(page: CampLandingPage, baseUrl: string): string {
  return `${baseUrl}${CAMP_EVENT_IMAGE_BY_SLUG[page.slug] ?? '/og-image.jpg'}`;
}

function stripJsonLdContext(node: Record<string, unknown>): Record<string, unknown> {
  const { '@context': _ctx, ...rest } = node;
  return rest;
}

function growWiseEventLocation() {
  return {
    name: 'GrowWise',
    address: {
      streetAddress: CONTACT_INFO.street,
      addressLocality: 'Dublin',
      addressRegion: 'CA',
      postalCode: CONTACT_INFO.zipCode || '94568',
      addressCountry: 'US',
    },
  };
}

function parseClockTo24h(clock: string): string {
  const m = clock.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!m) return '09:00:00';
  let hour = parseInt(m[1], 10);
  const min = m[2];
  const pm = m[3].toUpperCase() === 'PM';
  if (pm && hour !== 12) hour += 12;
  if (!pm && hour === 12) hour = 0;
  return `${String(hour).padStart(2, '0')}:${min}:00`;
}

function slotTimeToIso(date: string, timeRange: string, isEnd: boolean): string {
  const parts = timeRange.split('-').map((s) => s.trim());
  const clock = isEnd ? parts[parts.length - 1] : parts[0];
  return `${date}T${parseClockTo24h(clock)}${PT_OFFSET}`;
}

function formatEducationalLevel(program: Program): string {
  const ag = program.ageGroup;
  if (ag.startsWith('Grades')) return ag;
  if (ag === 'HighSchool') return 'High School';
  if (program.ageGroupLabel === 'Grade group' || /^\d/.test(ag)) {
    return `Grades ${ag}`;
  }
  return ag;
}

function resolveProgramUrl(
  programId: string,
  locale: string,
  baseUrl: string,
): string {
  const seoLink = getSummerCampProgramSeoLink(programId);
  if (seoLink) {
    return absoluteSiteUrl(`/camps/${seoLink.slug}`, locale, baseUrl);
  }
  return absoluteSiteUrl('/camps/summer', locale, baseUrl);
}

function getProgramById(programId: string): Program | undefined {
  return getDefaultSummerCampData().programs.find((p) => p.id === programId);
}

function getInPersonSlotPrice(level: Level, slotPrice: number): number {
  if (slotPrice > 0) return slotPrice;
  const byProgram = level.priceByProgramAndFormat;
  if (!byProgram) return 0;
  const prices = byProgram.default ?? Object.values(byProgram)[0];
  return prices?.['In-Person'] ?? 0;
}

function defaultSlotTime(program: Program): string {
  return program.category === 'Full Day Camps' ? '9:00 AM - 4:00 PM' : '9:00 AM - 12:00 PM';
}

const GROWWISE_PERFORMER = { name: 'GrowWise School', type: 'Organization' as const };

function offerAvailabilityForProgram(programId: string | undefined): string {
  return programId && isSummerCampApplicationsClosed(programId) ? SOLD_OUT : IN_STOCK;
}

function buildEventNode({
  name,
  description,
  startDate,
  endDate,
  price,
  pageUrl,
  baseUrl,
  image,
  availability,
  now,
}: {
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  price: number;
  pageUrl: string;
  baseUrl: string;
  image: string;
  availability?: string;
  now: Date;
}): Record<string, unknown> {
  // Past sessions keep their explicit dates but carry no Offer (nothing is bookable).
  const pastSession = isCohortPast(endDate, now);
  return stripJsonLdContext(
    generateEventSchema({
      name,
      description,
      startDate,
      endDate,
      location: growWiseEventLocation(),
      organizer: { name: 'GrowWise', url: baseUrl },
      image,
      ...(pastSession
        ? {}
        : {
            offers: {
              price: String(price),
              priceCurrency: 'USD',
              availability: availability ?? IN_STOCK,
              url: pageUrl,
              validFrom: '2026-01-01',
            },
          }),
      eventStatus: EVENT_SCHEDULED,
      eventAttendanceMode: OFFLINE_MODE,
      performer: GROWWISE_PERFORMER,
    }) as Record<string, unknown>,
  );
}

function buildWeeklySlotEvents(
  page: CampLandingPage,
  program: Program,
  pageUrl: string,
  baseUrl: string,
  now: Date,
): Record<string, unknown>[] {
  const events: Record<string, unknown>[] = [];
  const timeRange = defaultSlotTime(program);

  for (const level of program.levels) {
    for (const slot of level.slots) {
      const weekMatch = slot.label.match(/Week\s+(\d+)/i);
      const weekIndex0 = weekMatch ? parseInt(weekMatch[1], 10) - 1 : -1;
      const range = weekIndex0 >= 0 ? getSummerCampWeekIsoRange(weekIndex0) : undefined;
      if (!range) continue;

      const price = getInPersonSlotPrice(level, slot.price);
      events.push(
        buildEventNode({
          name: `${page.h1} — ${slot.label}`,
          description: page.metaDescription,
          startDate: slotTimeToIso(range.startDate, slot.time || timeRange, false),
          endDate: slotTimeToIso(range.endDate, slot.time || timeRange, true),
          price,
          pageUrl,
          baseUrl,
          image: resolveCampEventImage(page, baseUrl),
          availability: offerAvailabilityForProgram(program.id),
          now,
        }),
      );
    }
  }

  return events;
}

function buildMathOlympiadEvents(
  page: CampLandingPage,
  pageUrl: string,
  baseUrl: string,
  now: Date,
): Record<string, unknown>[] {
  const { olympiadTierConfigs } = getDefaultSummerCampData();
  const tier1 = olympiadTierConfigs.find((t) => t.id === 'tier1');
  const tier2 = olympiadTierConfigs.find((t) => t.id === 'tier2');
  const events: Record<string, unknown>[] = [];
  const timeRange = '9:00 AM - 12:00 PM';

  if (tier1) {
    for (let i = 0; i < tier1.slotCount; i++) {
      const range = getSummerCampWeekIsoRange(i);
      if (!range) continue;
      events.push(
        buildEventNode({
          name: `${page.h1} — ${formatCampWeekSlotHeading(i)} (Tier 1)`,
          description: page.metaDescription,
          startDate: slotTimeToIso(range.startDate, timeRange, false),
          endDate: slotTimeToIso(range.endDate, timeRange, true),
          price: tier1.priceByFormat['In-Person'],
          pageUrl,
          baseUrl,
          image: resolveCampEventImage(page, baseUrl),
          now,
        }),
      );
    }
  }

  if (tier2) {
    for (let i = 0; i < tier2.slotCount; i++) {
      const range = getMathOlympiadTier2IsoRange(i);
      if (!range) continue;
      events.push(
        buildEventNode({
          name: `${page.h1} — ${formatOlympiadTier2SlotHeading(i)} (Tier 2)`,
          description: page.metaDescription,
          startDate: slotTimeToIso(range.startDate, timeRange, false),
          endDate: slotTimeToIso(range.endDate, timeRange, true),
          price: tier2.priceByFormat['In-Person'],
          pageUrl,
          baseUrl,
          image: resolveCampEventImage(page, baseUrl),
          now,
        }),
      );
    }
  }

  return events;
}

function buildCampCourseNode(
  page: CampLandingPage,
  program: Program,
  pageUrl: string,
  now: Date,
): Record<string, unknown> {
  // Summer 2026 is the only season in data: once it ends, the evergreen Course page has no bookable Offer.
  const seasonEnded = isSummerCamp2026Past(now);
  return stripJsonLdContext(
    generateCourseSchema({
      name: page.h1,
      description: page.metaDescription,
      provider: 'GrowWise',
      educationalLevel: formatEducationalLevel(program),
      url: pageUrl,
      location: growWiseEventLocation(),
      ...(seasonEnded
        ? {}
        : {
            offers: {
              price: String(program.startingPrice),
              priceCurrency: 'USD',
              availability: offerAvailabilityForProgram(program.id),
              url: pageUrl,
              validFrom: '2026-01-01',
            },
          }),
    }) as Record<string, unknown>,
  );
}

function buildCampWebPageNode(page: CampLandingPage, pageUrl: string): Record<string, unknown> {
  const baseUrl = getCanonicalSiteUrl();
  return {
    '@type': 'WebPage',
    '@id': `${pageUrl}#webpage`,
    url: pageUrl,
    name: page.seoTitle,
    description: page.metaDescription,
    isPartOf: {
      '@type': 'WebSite',
      name: 'GrowWise School',
      url: baseUrl,
    },
    about: {
      '@type': 'EducationalOrganization',
      name: 'GrowWise School',
      url: baseUrl,
    },
  };
}

function buildCampFaqNode(page: CampLandingPage): Record<string, unknown> | null {
  if (page.faqItems.length === 0) return null;
  return {
    '@type': 'FAQPage',
    mainEntity: page.faqItems.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

export const SUMMER_HUB_EVENT_DESCRIPTION =
  'Weekly 2026 summer camps in Dublin, CA for Grades 3–12: Math, Robotics, Coding, AI, game development, and writing. Online and in-person options available June through August.';

/**
 * `/camps/summer` hub Event JSON-LD. Keeps the explicit 2026 season dates; the Offer (price +
 * InStock) is emitted only while the season has not ended in America/Los_Angeles.
 */
export function buildSummerHubEventSchema(
  locale: string,
  now: Date = new Date(),
): Record<string, unknown> {
  const baseUrl = getCanonicalSiteUrl();
  const seasonEnded = isCohortPast(SUMMER_CAMP_EVENT_END_ISO, now);
  return generateEventSchema({
    name: 'Math, Robotics, Coding & AI Summer Camps 2026 — Dublin, CA',
    description: SUMMER_HUB_EVENT_DESCRIPTION,
    startDate: SUMMER_CAMP_EVENT_START_ISO,
    endDate: SUMMER_CAMP_EVENT_END_ISO,
    location: growWiseEventLocation(),
    organizer: { name: 'GrowWise', url: baseUrl },
    image: `${baseUrl}/og-image.jpg`,
    ...(seasonEnded
      ? {}
      : {
          offers: {
            price: String(getMinimumPublishedSummerCampPriceUsd()),
            priceCurrency: 'USD',
            availability: IN_STOCK,
            url: absoluteSiteUrl('/camps/summer', locale, baseUrl),
            validFrom: '2026-01-01',
          },
        }),
    performer: GROWWISE_PERFORMER,
    eventStatus: EVENT_SCHEDULED,
    eventAttendanceMode: OFFLINE_MODE,
  }) as Record<string, unknown>;
}

/** ItemList of all 7 summer hub programs in track order. */
export function buildSummerHubCampItemListSchema(locale: string) {
  const baseUrl = getCanonicalSiteUrl();
  const ordered = orderProgramsBySummerCampTrack(
    filterSummerCampHubPrograms(getDefaultSummerCampData().programs),
  );
  const items = ordered.map((program) => ({
    name: program.title,
    url: resolveProgramUrl(program.id, locale, baseUrl),
  }));
  return generateItemListSchema('Summer camp programs (Dublin, CA)', items);
}

/** Single @graph JSON-LD for a camp landing page: Course, Events, Breadcrumb, WebPage, FAQ. */
export function buildCampLandingJsonLdGraph(
  page: CampLandingPage,
  locale: string,
  now: Date = new Date(),
): Record<string, unknown> {
  const baseUrl = getCanonicalSiteUrl();
  const pageUrl = absoluteSiteUrl(`/camps/${page.slug}`, locale, baseUrl);
  const programId = CAMP_SLUG_TO_PROGRAM_ID[page.slug];
  const program = programId ? getProgramById(programId) : undefined;

  const graph: Record<string, unknown>[] = [];

  if (program) {
    graph.push(buildCampCourseNode(page, program, pageUrl, now));

    const events =
      program.id === 'math-olympiad'
        ? buildMathOlympiadEvents(page, pageUrl, baseUrl, now)
        : buildWeeklySlotEvents(page, program, pageUrl, baseUrl, now);
    graph.push(...events);
  }

  graph.push(
    stripJsonLdContext(
      generateBreadcrumbSchema([
        { name: 'Home', url: absoluteSiteUrl('/', locale, baseUrl) },
        { name: 'Summer Camps', url: absoluteSiteUrl('/camps/summer', locale, baseUrl) },
        { name: page.h1, url: pageUrl },
      ]) as Record<string, unknown>,
    ),
  );

  graph.push(buildCampWebPageNode(page, pageUrl));

  const faq = buildCampFaqNode(page);
  if (faq) graph.push(faq);

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}
