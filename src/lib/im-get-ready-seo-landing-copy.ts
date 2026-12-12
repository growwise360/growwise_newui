import imGetReadyCopy from '@/i18n/messages/summer-im-get-ready-dublin-ca-en.json';
import type { AcademicSeoFaqItem } from '@/lib/schema/academic-seo-landing-jsonld';
import { ACADEMIC_SEO_HUB_PATH } from '@/lib/academic-seo-landing-config';
import { ACADEMIC_HUB_FILTER_QUERY_VALUES } from '@/lib/academic-summer-program-filters';
import {
  SUMMER_2027_COMING_SOON_BADGE,
  SUMMER_2027_WAITLIST_CTA,
  SUMMER_EARLY_BIRD_WAITLIST_PATH,
  isSummerCamp2026Past,
  toSummer2027ScheduleLine,
} from '@/lib/camps/cohort-status';

export type ImGetReadyNavItemCopy = {
  readonly label: string;
  readonly href: string;
  readonly type: 'anchor' | 'route';
};

export type ImGetReadyProgramCardCopy = {
  readonly id: string;
  readonly title: string;
  readonly gradeBadge: string;
  readonly headline?: string;
  readonly subheadline?: string;
  readonly positioningLines?: readonly string[];
  readonly tagline?: string;
  readonly scheduleLine: string;
  readonly bestForLabel?: string;
  readonly bestFor?: readonly string[];
  readonly workOnLabel?: string;
  readonly workOn?: readonly string[];
  readonly programLength: string;
  readonly priceLabel: string;
  readonly seatsLabel: string;
  readonly ctaLabel: string;
  readonly hubTrackId: 'im1' | 'im2';
};

export type ImGetReadyWorkOnModuleCopy = {
  readonly title: string;
  readonly bullets: readonly string[];
};

export type ImGetReadyCurriculumCardCopy = {
  readonly title: string;
  readonly text: string;
};

export type ImGetReadyCurriculumColumnCopy = {
  readonly title: string;
  readonly copy: string;
  readonly topics: readonly string[];
};

export type ImGetReadyComparisonRowCopy = {
  readonly label: string;
  readonly value: string;
};

export type ImGetReadyHowItWorksStepCopy = {
  readonly stepLabel: string;
  readonly title: string;
  readonly text: string;
};

export type ImGetReadyImDetailCopy = {
  readonly bestFor: readonly string[];
  readonly workOnModules: readonly ImGetReadyWorkOnModuleCopy[];
  readonly mistakePatterns: readonly string[];
  readonly curriculumAlignment: {
    readonly title: string;
    readonly copy: string;
    readonly cards: readonly ImGetReadyCurriculumCardCopy[];
  };
  readonly diagnosticMethod: {
    readonly title: string;
    readonly subtitle: string;
    readonly features: readonly { readonly title: string; readonly text: string }[];
  };
  readonly whyThisMatters: {
    readonly title: string;
    readonly copy: string;
    readonly habits: readonly string[];
  };
  readonly fourWeekStructure: {
    readonly title: string;
    readonly weeks: readonly { readonly title: string; readonly text: string }[];
  };
  readonly regularTutoring: {
    readonly title: string;
    readonly copy: string;
    readonly continuationLabel?: string;
    readonly items?: readonly string[];
  };
  readonly thankYouBenefit: {
    readonly title: string;
    readonly copy: string;
    readonly eligibilityNote: string;
  };
  readonly faq: readonly AcademicSeoFaqItem[];
  readonly finalCta: {
    readonly headline: string;
    readonly subheadline: string;
    readonly primaryCta: string;
    readonly secondaryCta: string;
  };
};

export type ImGetReadyIm1DetailCopy = ImGetReadyImDetailCopy;
export type ImGetReadyIm2DetailCopy = ImGetReadyImDetailCopy;

export type ImGetReadySeoLandingCopy = {
  readonly topNav: {
    readonly brandLabel: string;
    readonly items: readonly ImGetReadyNavItemCopy[];
    readonly ctaLabel: string;
  };
  readonly hero: {
    readonly eyebrow: string;
    readonly h1: string;
    readonly subheadline: string;
    readonly supportingText: string;
    readonly primaryCta: string;
    readonly secondaryCta: string;
    readonly trustBar: string;
  };
  readonly courseCardsSection: {
    readonly title: string;
    readonly intro: string;
  };
  readonly programCards: {
    readonly im1: ImGetReadyProgramCardCopy;
    readonly im2: ImGetReadyProgramCardCopy;
  };
  readonly im1Detail: ImGetReadyIm1DetailCopy;
  readonly im2Detail: ImGetReadyIm2DetailCopy;
  readonly curriculumAlignment: {
    readonly title: string;
    readonly intro: string;
    readonly im1: ImGetReadyCurriculumColumnCopy;
    readonly im2: ImGetReadyCurriculumColumnCopy;
  };
  readonly diagnosticMethod: {
    readonly title: string;
    readonly subtitle: string;
    readonly features: readonly { readonly title: string; readonly text: string }[];
  };
  readonly mistakePatterns: {
    readonly title: string;
    readonly intro: string;
    readonly im1Label: string;
    readonly im1Patterns: readonly string[];
    readonly im2Label: string;
    readonly im2Patterns: readonly string[];
  };
  readonly howItWorks: {
    readonly title: string;
    readonly stepsAriaLabel: string;
    readonly steps: readonly ImGetReadyHowItWorksStepCopy[];
  };
  readonly whatStudentsReceive: {
    readonly title: string;
    readonly items: readonly string[];
  };
  readonly regularTutoring: {
    readonly title: string;
    readonly copy: string;
    readonly subheading: string;
    readonly items: readonly string[];
  };
  readonly thankYouBenefit: {
    readonly title: string;
    readonly copy: string;
    readonly importantNote: string;
    readonly ctaLabel: string;
  };
  readonly comparison: {
    readonly title: string;
    readonly getReadyColumn: {
      readonly title: string;
      readonly rows: readonly ImGetReadyComparisonRowCopy[];
    };
    readonly regularTutoringColumn: {
      readonly title: string;
      readonly rows: readonly ImGetReadyComparisonRowCopy[];
    };
  };
  readonly finalCta: {
    readonly headline: string;
    readonly subheadline: string;
    readonly primaryCta: string;
    readonly secondaryCta: string;
  };
  readonly footerMicrocopy: string;
  readonly internalLinks: {
    readonly heading: string;
    readonly items: readonly { readonly href: string; readonly label: string }[];
  };
  readonly faq: readonly AcademicSeoFaqItem[];
};

const RAW_COPY = imGetReadyCopy as ImGetReadySeoLandingCopy;

/**
 * Summer 2026 is over: the IM Get Ready pages read "Summer 2027 · Coming soon" (no 2026 start
 * date) and every "Reserve" CTA becomes the early-bird waitlist. No 2027 dates or prices are
 * stated until the business confirms them.
 */
export const IM_GET_READY_COMING_SOON_BADGE = SUMMER_2027_COMING_SOON_BADGE;
export const IM_GET_READY_WAITLIST_CTA = SUMMER_2027_WAITLIST_CTA;

export function isImGetReadyComingSoon(now: Date = new Date()): boolean {
  return isSummerCamp2026Past(now);
}

/**
 * Target of the "Reserve" CTAs: the academic hub booking grid while Summer 2026 is open,
 * the early-bird waitlist contact form afterwards. Locale-free; wrap with createLocaleUrl.
 */
export function getImGetReadyReservePath(trackId?: 'im1' | 'im2'): string {
  if (isImGetReadyComingSoon()) return SUMMER_EARLY_BIRD_WAITLIST_PATH;
  const query = ACADEMIC_HUB_FILTER_QUERY_VALUES.getReadyMath;
  return `${ACADEMIC_SEO_HUB_PATH}?filter=${query}${trackId ? `#track-${trackId}` : ''}`;
}

export const toComingSoonScheduleLine = toSummer2027ScheduleLine;

function comingSoonCard(card: ImGetReadyProgramCardCopy): ImGetReadyProgramCardCopy {
  return {
    ...card,
    scheduleLine: toComingSoonScheduleLine(card.scheduleLine),
    ctaLabel: IM_GET_READY_WAITLIST_CTA,
  };
}

function comingSoonDetail(detail: ImGetReadyImDetailCopy): ImGetReadyImDetailCopy {
  return { ...detail, finalCta: { ...detail.finalCta, primaryCta: IM_GET_READY_WAITLIST_CTA } };
}

/** Season-aware copy: unchanged while Summer 2026 is current, "coming soon" afterwards. */
function seasonCopy(): ImGetReadySeoLandingCopy {
  if (!isImGetReadyComingSoon()) return RAW_COPY;
  return {
    ...RAW_COPY,
    topNav: { ...RAW_COPY.topNav, ctaLabel: IM_GET_READY_WAITLIST_CTA },
    hero: {
      ...RAW_COPY.hero,
      eyebrow: `${IM_GET_READY_COMING_SOON_BADGE} · ${RAW_COPY.hero.eyebrow}`,
      primaryCta: IM_GET_READY_WAITLIST_CTA,
    },
    programCards: {
      im1: comingSoonCard(RAW_COPY.programCards.im1),
      im2: comingSoonCard(RAW_COPY.programCards.im2),
    },
    im1Detail: comingSoonDetail(RAW_COPY.im1Detail),
    im2Detail: comingSoonDetail(RAW_COPY.im2Detail),
    finalCta: { ...RAW_COPY.finalCta, primaryCta: IM_GET_READY_WAITLIST_CTA },
  };
}

export type ImTrackGetReadySeoLandingCopy = {
  readonly trackId: 'im1' | 'im2';
  readonly topNav: ImGetReadySeoLandingCopy['topNav'];
  readonly hero: {
    readonly eyebrow: string;
    readonly h1: string;
    readonly subheadline: string;
    readonly supportingText: string;
    readonly gradeBadge: string;
    readonly scheduleLine: string;
    readonly programLength: string;
    readonly priceLabel: string;
    readonly seatsLabel: string;
    readonly primaryCta: string;
    readonly secondaryCta: string;
    readonly trustBar: string;
  };
  readonly detail: ImGetReadyImDetailCopy;
  readonly comparison: ImGetReadySeoLandingCopy['comparison'];
  readonly whatStudentsReceive: ImGetReadySeoLandingCopy['whatStudentsReceive'];
  readonly siblingPage: {
    readonly href: string;
    readonly label: string;
    readonly description: string;
  };
  readonly internalLinks: ImGetReadySeoLandingCopy['internalLinks'];
  readonly footerMicrocopy: string;
  readonly faq: readonly AcademicSeoFaqItem[];
};

/** User-visible overview hero H1 (also used in E2E smoke expectations). */
export const IM_GET_READY_OVERVIEW_HERO_H1 =
  'IM1 & IM2 Get Ready Summer Cohorts — DUSD & PUSD, Dublin CA';

export function getImGetReadySeoLandingCopy(): ImGetReadySeoLandingCopy {
  const copy = seasonCopy();
  return {
    ...copy,
    hero: {
      ...copy.hero,
      h1: IM_GET_READY_OVERVIEW_HERO_H1,
    },
  };
}

function buildTrackNav(trackId: 'im1' | 'im2'): ImGetReadySeoLandingCopy['topNav'] {
  const faqAnchor = trackId === 'im1' ? '#im1-faq' : '#im2-faq';
  return {
    brandLabel: 'GrowWise Math',
    items: [
      { label: 'Curriculum', href: '#curriculum', type: 'anchor' },
      { label: 'How It Works', href: '#how-it-works', type: 'anchor' },
      { label: 'Regular Tutoring', href: '/academic/math/high-school', type: 'route' },
      { label: 'FAQ', href: faqAnchor, type: 'anchor' },
    ],
    ctaLabel: isImGetReadyComingSoon()
      ? IM_GET_READY_WAITLIST_CTA
      : trackId === 'im1'
        ? 'Reserve IM1 Spot'
        : 'Reserve IM2 Spot',
  };
}

function buildTrackHero(trackId: 'im1' | 'im2'): ImTrackGetReadySeoLandingCopy['hero'] {
  const copy = seasonCopy();
  const card = copy.programCards[trackId];
  const combinedHero = copy.hero;
  const badge = isImGetReadyComingSoon() ? `${IM_GET_READY_COMING_SOON_BADGE} · ` : '';

  if (trackId === 'im1') {
    return {
      eyebrow: `${badge}DUSD & PUSD-Aligned · IM1 Get Ready · Dublin, CA`,
      h1: 'IM1 Get Ready Summer Cohort for Integrated Math 1',
      subheadline: card.headline ?? 'Start IM1 with strong algebra habits before the pace picks up.',
      supportingText: card.subheadline ?? combinedHero.supportingText,
      gradeBadge: 'Entering Integrated Math 1 · often Grade 7 accelerated',
      scheduleLine: card.scheduleLine,
      programLength: card.programLength,
      priceLabel: card.priceLabel,
      seatsLabel: card.seatsLabel,
      primaryCta: card.ctaLabel,
      secondaryCta: 'Ask a Question',
      trustBar: combinedHero.trustBar,
    };
  }

  return {
    eyebrow: `${badge}DUSD & PUSD-Aligned · IM2 Get Ready · Dublin, CA`,
    h1: 'IM2 Get Ready Summer Cohort for Integrated Math 2',
    subheadline: card.headline ?? 'Move into IM2 ready for geometry reasoning, proof, and similarity.',
    supportingText: card.subheadline ?? combinedHero.supportingText,
    gradeBadge: card.gradeBadge,
    scheduleLine: card.scheduleLine,
    programLength: card.programLength,
    priceLabel: card.priceLabel,
    seatsLabel: card.seatsLabel,
    primaryCta: card.ctaLabel,
    secondaryCta: 'Ask a Question',
    trustBar: combinedHero.trustBar,
  };
}

export function getIm1GetReadySeoLandingCopy(): ImTrackGetReadySeoLandingCopy {
  return {
    trackId: 'im1',
    topNav: buildTrackNav('im1'),
    hero: buildTrackHero('im1'),
    detail: seasonCopy().im1Detail,
    comparison: RAW_COPY.comparison,
    whatStudentsReceive: RAW_COPY.whatStudentsReceive,
    siblingPage: {
      href: '/camps/summer-im2-get-ready-dublin-ca',
      label: 'View IM2 Get Ready →',
      description: 'Preparing for Integrated Math 2 instead? See the IM2 first-quarter readiness cohort.',
    },
    internalLinks: {
      heading: 'Helpful links',
      items: [
        { href: '/camps/summer-im-get-ready-dublin-ca', label: 'Compare IM1 & IM2 Get Ready programs' },
        { href: '/camps/academic-summer-programs-dublin-ca', label: 'See all summer programs' },
        { href: '/courses/integrated-math-1-dublin-ca', label: 'Year-round IM1 tutoring in Dublin' },
        { href: '/contact', label: 'Contact us with questions' },
      ],
    },
    footerMicrocopy: RAW_COPY.footerMicrocopy,
    faq: RAW_COPY.im1Detail.faq,
  };
}

export function getIm2GetReadySeoLandingCopy(): ImTrackGetReadySeoLandingCopy {
  return {
    trackId: 'im2',
    topNav: buildTrackNav('im2'),
    hero: buildTrackHero('im2'),
    detail: seasonCopy().im2Detail,
    comparison: RAW_COPY.comparison,
    whatStudentsReceive: RAW_COPY.whatStudentsReceive,
    siblingPage: {
      href: '/camps/summer-im1-get-ready-dublin-ca',
      label: 'View IM1 Get Ready →',
      description: 'Entering Integrated Math 1 instead? See the IM1 first-quarter readiness cohort.',
    },
    internalLinks: {
      heading: 'Helpful links',
      items: [
        { href: '/camps/summer-im-get-ready-dublin-ca', label: 'Compare IM1 & IM2 Get Ready programs' },
        { href: '/camps/academic-summer-programs-dublin-ca', label: 'See all summer programs' },
        { href: '/academic/math/high-school', label: 'Year-round high school math tutoring' },
        { href: '/contact', label: 'Contact us with questions' },
      ],
    },
    footerMicrocopy: RAW_COPY.footerMicrocopy,
    faq: RAW_COPY.im2Detail.faq,
  };
}
