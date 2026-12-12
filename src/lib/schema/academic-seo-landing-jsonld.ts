import { CONTACT_INFO } from '@/lib/constants';
import { publicOfferPriceFields } from '@/lib/seo/structuredData';
import type { AcademicSeoLandingPageId } from '@/lib/academic-seo-landing-config';
import { ACADEMIC_SEO_LANDING_PAGES } from '@/lib/academic-seo-landing-config';
import { isSummerCamp2026Past } from '@/lib/camps/cohort-status';

const ORG_NAME = 'GrowWise School';
const PROVIDER_ADDRESS = `${CONTACT_INFO.street}, Dublin, CA ${CONTACT_INFO.zipCode}`;
const SCHEMA_PHONE = '+19254564606';

const WEEKDAY_SCHEDULE = {
  startDate: '2026-06-15',
  endDate: '2026-07-11',
  repeatFrequency: 'P1D',
  byDay: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] as const,
};

const MWF_SCHEDULE_JUNE = {
  startDate: '2026-06-15',
  endDate: '2026-07-11',
  byDay: ['Monday', 'Wednesday', 'Friday'] as const,
};

const MWF_SCHEDULE_JULY = {
  startDate: '2026-07-20',
  endDate: '2026-08-15',
  byDay: ['Monday', 'Wednesday', 'Friday'] as const,
};

const STANDARD_GET_READY_OFFERS = [
  { price: '249', priceCurrency: 'USD', name: '2-week sprint' },
  { price: '449', priceCurrency: 'USD', name: 'Both cohorts' },
] as const;

function courseProviderWithPhone() {
  return {
    '@type': 'EducationalOrganization' as const,
    name: ORG_NAME,
    address: PROVIDER_ADDRESS,
    telephone: SCHEMA_PHONE,
  };
}

function courseSchedule(schedule: {
  startDate: string;
  endDate: string;
  byDay: readonly string[];
  repeatFrequency?: string;
}) {
  return {
    '@type': 'Schedule' as const,
    startDate: schedule.startDate,
    endDate: schedule.endDate,
    ...(schedule.repeatFrequency ? { repeatFrequency: schedule.repeatFrequency } : {}),
    byDay: [...schedule.byDay],
  };
}

function courseOffer(offer: { price: string; priceCurrency: string; name: string }) {
  return {
    '@type': 'Offer' as const,
    ...publicOfferPriceFields(offer.price, offer.priceCurrency),
    name: offer.name,
  };
}

const READ_TO_PROVE_COURSE = {
  '@type': 'Course' as const,
  name: 'Read to Prove — Summer Reading Program Dublin CA',
  description:
    'Summer reading comprehension sprint in Dublin, CA. Main idea, inference, vocabulary, text evidence. Grades 1–8. 90 min/day. Starts June 15.',
  provider: courseProviderWithPhone(),
  courseSchedule: courseSchedule(WEEKDAY_SCHEDULE),
  offers: [
    courseOffer({ price: '249', priceCurrency: 'USD', name: 'Grades 1–5' }),
    courseOffer({ price: '349', priceCurrency: 'USD', name: 'Grades 6–8' }),
  ],
};

const WRITE_TO_EXPLAIN_COURSE = {
  '@type': 'Course' as const,
  name: 'Write to Explain — Summer Writing Program Dublin CA',
  description:
    'Summer writing sprint in Dublin, CA. Sentence structure, paragraph writing, essays, revision. Grades 1–8. 90 min/day. Starts June 15.',
  provider: courseProviderWithPhone(),
  courseSchedule: courseSchedule(WEEKDAY_SCHEDULE),
  offers: [
    courseOffer({ price: '249', priceCurrency: 'USD', name: 'Grades 1–5' }),
    courseOffer({ price: '349', priceCurrency: 'USD', name: 'Grades 6–8' }),
  ],
};

const BRIDGE_THE_GAP_COURSE = {
  '@type': 'Course' as const,
  name: 'Bridge the Gap Math — Summer Math Program Dublin CA',
  description:
    'Summer math foundations program in Dublin, CA. Fractions, word problems, multi-step math, grade readiness. Grades 1–8. 90 min/day. Starts June 15. DUSD aligned.',
  provider: courseProviderWithPhone(),
  courseSchedule: courseSchedule(WEEKDAY_SCHEDULE),
  offers: [
    courseOffer({ price: '249', priceCurrency: 'USD', name: 'Grades 1–5' }),
    courseOffer({ price: '349', priceCurrency: 'USD', name: 'Grades 6–8' }),
  ],
};

const ALGEBRA_COURSE = {
  '@type': 'Course' as const,
  name: 'Algebra 1 Get Ready — Summer Algebra Program Dublin CA',
  description:
    'DUSD-aligned Algebra 1 summer program in Dublin, CA. Equations, functions, graphing, inequalities. Grades 7–8. Mon/Wed/Fri evenings 5–6:30 PM. Starts June 15.',
  provider: courseProviderWithPhone(),
  courseSchedule: courseSchedule(MWF_SCHEDULE_JUNE),
  offers: [
    courseOffer({ price: '249', priceCurrency: 'USD', name: '2-week sprint' }),
    courseOffer({ price: '449', priceCurrency: 'USD', name: 'Both cohorts' }),
  ],
};

const GEOMETRY_COURSE = {
  '@type': 'Course' as const,
  name: 'Geometry Get Ready — Summer Geometry Program Dublin CA',
  description:
    'DUSD-aligned Geometry summer program in Dublin, CA. Proofs, triangles, similarity, coordinate geometry. Grades 9–10. Mon/Wed/Fri evenings 5–6:30 PM. Starts June 15.',
  provider: courseProviderWithPhone(),
  courseSchedule: courseSchedule(MWF_SCHEDULE_JUNE),
  offers: [
    courseOffer({ price: '279', priceCurrency: 'USD', name: '2-week sprint' }),
    courseOffer({ price: '499', priceCurrency: 'USD', name: 'Both cohorts' }),
  ],
};

const IM1_GET_READY_COURSE_2026 = {
  '@type': 'Course' as const,
  name: 'IM1 Get Ready — Integrated Math 1 Summer Prep Dublin CA',
  description:
    'Grade 7 accelerated math readiness. 100% DUSD aligned. Mon/Wed/Fri evenings 5–6:30 PM. Starts July 20. Dublin, CA.',
  provider: courseProviderWithPhone(),
  courseSchedule: courseSchedule(MWF_SCHEDULE_JULY),
  offers: STANDARD_GET_READY_OFFERS.map(courseOffer),
};

const IM2_GET_READY_COURSE_2026 = {
  '@type': 'Course' as const,
  name: 'IM2 Get Ready — Integrated Math 2 Summer Prep Dublin CA',
  description:
    'Grade 8 Integrated Math 2 readiness. 100% DUSD aligned. Mon/Wed/Fri evenings 5–6:30 PM. Starts July 20. Dublin, CA.',
  provider: courseProviderWithPhone(),
  courseSchedule: courseSchedule(MWF_SCHEDULE_JULY),
  offers: STANDARD_GET_READY_OFFERS.map(courseOffer),
};

type SummerCourse = { description: string; courseSchedule: ReturnType<typeof courseSchedule> };

/**
 * After Summer 2026 the academic summer pages read "Summer 2027 · Coming soon": drop the past
 * 2026 schedule and start date from the Course schema (no 2027 dates until confirmed).
 */
function seasonCourse<T extends SummerCourse>(course: T): Omit<T, 'courseSchedule'> | T {
  if (!isSummerCamp2026Past()) return course;
  const { courseSchedule: _pastSchedule, ...rest } = course;
  return {
    ...rest,
    description: course.description.replace(/Starts [A-Z][a-z]+ \d{1,2}\./, 'Summer 2027 coming soon.'),
  };
}

export type AcademicSeoFaqItem = {
  question: string;
  answer: string;
};

export function buildAcademicSeoLandingCourseSchema(pageId: AcademicSeoLandingPageId): object {
  switch (pageId) {
    case 'readingWriting':
      return {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'Summer Reading & Writing Programs Dublin CA',
        itemListElement: [
          { '@type': 'ListItem', position: 1, item: seasonCourse(READ_TO_PROVE_COURSE) },
          { '@type': 'ListItem', position: 2, item: seasonCourse(WRITE_TO_EXPLAIN_COURSE) },
        ],
      };
    case 'mathFoundations':
      return { '@context': 'https://schema.org', ...seasonCourse(BRIDGE_THE_GAP_COURSE) };
    case 'algebra':
      return { '@context': 'https://schema.org', ...seasonCourse(ALGEBRA_COURSE) };
    case 'geometry':
      return { '@context': 'https://schema.org', ...seasonCourse(GEOMETRY_COURSE) };
    case 'imGetReady':
      return {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'IM1 & IM2 Get Ready Programs Dublin CA',
        itemListElement: [
          { '@type': 'ListItem', position: 1, item: seasonCourse(IM1_GET_READY_COURSE_2026) },
          { '@type': 'ListItem', position: 2, item: seasonCourse(IM2_GET_READY_COURSE_2026) },
        ],
      };
    case 'im1GetReady':
      return { '@context': 'https://schema.org', ...seasonCourse(IM1_GET_READY_COURSE_2026) };
    case 'im2GetReady':
      return { '@context': 'https://schema.org', ...seasonCourse(IM2_GET_READY_COURSE_2026) };
    default: {
      const _exhaustive: never = pageId;
      return _exhaustive;
    }
  }
}

export function buildAcademicSeoLandingWebPageName(pageId: AcademicSeoLandingPageId): string {
  return ACADEMIC_SEO_LANDING_PAGES[pageId].breadcrumbLabel;
}
