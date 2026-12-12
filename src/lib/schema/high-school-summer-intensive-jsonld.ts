import { CONTACT_INFO } from '@/lib/constants';
import {
  HIGH_SCHOOL_SUMMER_INTENSIVE_2026_COHORT,
  isCohortPast,
} from '@/lib/camps/cohort-status';

const ORG_NAME = 'GrowWise School';
const SCHEMA_PHONE = '+19254564606';

const INTENSIVE_SCHEDULE = {
  startDate: HIGH_SCHOOL_SUMMER_INTENSIVE_2026_COHORT.startDate,
  endDate: HIGH_SCHOOL_SUMMER_INTENSIVE_2026_COHORT.endDate,
  repeatFrequency: 'P1D',
  byDay: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] as const,
};

const COURSE_OFFER = {
  '@type': 'Offer' as const,
  category: 'Paid',
  name: '6-week summer intensive',
};

const INTENSIVE_COURSES = [
  {
    name: 'Algebra 1 Summer Intensive',
    description:
      '6-week summer Algebra 1 intensive for Grades 8–9. Linear equations, quadratics, and DUSD/PUSD-aligned foundations. Dublin, CA.',
  },
  {
    name: 'Algebra 2 Summer Intensive',
    description:
      '6-week summer Algebra 2 intensive for Grades 10–11. Polynomial, exponential, and trigonometric foundations. Dublin, CA.',
  },
  {
    name: 'Advanced Algebra 2 Summer Intensive',
    description:
      'Accelerated 6-week Algebra 2 intensive for honors-track students. Dublin, CA.',
  },
  {
    name: 'Precalculus Summer Intensive',
    description:
      '6-week Precalculus intensive preparing students for Calculus. Functions, trigonometry, and analytical geometry. Dublin, CA.',
  },
  {
    name: 'AP Precalculus Summer Intensive',
    description:
      'College Board–aligned AP Precalculus summer intensive with exam-focused review. Dublin, CA.',
  },
  {
    name: 'Calculus AB Summer Intensive',
    description:
      '6-week AP Calculus AB summer intensive. Limits, derivatives, integrals, and exam strategies. Dublin, CA.',
  },
] as const;

/** @id reference to the sitewide org JSON-LD (root layout) — no NAP duplication. */
function courseProvider() {
  return { '@id': 'https://growwiseschool.org#organization' };
}

function courseSchedule() {
  return {
    '@type': 'Schedule' as const,
    startDate: INTENSIVE_SCHEDULE.startDate,
    endDate: INTENSIVE_SCHEDULE.endDate,
    repeatFrequency: INTENSIVE_SCHEDULE.repeatFrequency,
    byDay: [...INTENSIVE_SCHEDULE.byDay],
  };
}

/** Page-specific EducationalOrganization JSON-LD for the high school summer intensive hub. */
export function buildHighSchoolSummerIntensiveOrgSchema(baseUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    name: ORG_NAME,
    url: baseUrl,
    logo: `${baseUrl}/assets/growwise-logo.png`,
    description:
      'Small-group high school summer math intensives in Dublin, CA. Algebra 1 through AP Calculus AB. DUSD and PUSD aligned.',
    address: {
      '@type': 'PostalAddress',
      streetAddress: CONTACT_INFO.street,
      addressLocality: 'Dublin',
      addressRegion: 'CA',
      postalCode: CONTACT_INFO.zipCode,
      addressCountry: 'US',
    },
    telephone: SCHEMA_PHONE,
    email: CONTACT_INFO.email,
    areaServed: ['Dublin, CA', 'Pleasanton, CA', 'San Ramon, CA', 'Livermore, CA'],
  };
}

/**
 * ItemList of Course JSON-LD for GrowWise high school summer intensives.
 * The Summer 2026 schedule dates stay explicit; once that cohort has ended (America/Los_Angeles)
 * the Offer is dropped so no past session is presented as purchasable.
 */
export function buildHighSchoolSummerIntensiveCourseItemListSchema(now: Date = new Date()) {
  const cohortEnded = isCohortPast(INTENSIVE_SCHEDULE.endDate, now);
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'GrowWise High School Summer Math Intensives',
    description:
      '6-week summer math intensives for Grades 8–12 in Dublin, CA — Algebra 1 through AP Calculus AB',
    itemListElement: INTENSIVE_COURSES.map((course, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'Course',
        name: course.name,
        description: course.description,
        provider: courseProvider(),
        courseSchedule: courseSchedule(),
        ...(cohortEnded ? {} : { offers: [COURSE_OFFER] }),
      },
    })),
  };
}
