import canonicalSummerCampEn from '@/i18n/messages/summer-camp-canonical-en.json';
import { SUMMER_EARLY_BIRD_WAITLIST_PATH, isSummerCamp2026Past } from '@/lib/camps/cohort-status';
import * as copyModule from '@/lib/im-get-ready-seo-landing-copy';
import * as jsonLd from '@/lib/schema/academic-seo-landing-jsonld';
import { getAcademicSeoLandingCopy } from '@/lib/academic-seo-landing-copy';
import { buildAcademicSeoStaticProgramCard } from '@/lib/academic-seo-landing-program-cards';
import { getAcademicGetReadyPickCardMeta, getAcademicSprintPickCardMeta } from '@/lib/academic-summer-programs-hub-data';
import { buildAcademicSummerProgramsCourseItemListSchema } from '@/lib/schema/academic-summer-programs-hub-jsonld';
import { ACADEMIC_SUMMER_PROGRAMS_HUB_FAQS } from '@/lib/schema/academic-summer-programs-hub-jsonld-faqs';
import academicHubPageEn from '@/i18n/messages/academic-summer-programs-en.json';
import { COMMERCIAL_VALUE_ROUTES } from '@/lib/siteProof';
import { getSummerHubVisibleFaqs } from '@/lib/schema/summer-hub-jsonld-faqs';

/**
 * After Summer 2026 the main summer camp page reads "Summer 2027 — coming soon".
 * 2027 dates, prices and early-bird terms are not confirmed, so none may appear in this copy.
 */
const UNCONFIRMED_DETAILS = /\$\d|\d+%|\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.? \d{1,2}\b|deadline|spots? left|filling fast/i;

describe('Summer 2027 coming-soon copy', () => {
  const ended = canonicalSummerCampEn.seasonEnded;

  it('names Summer 2027 and the early-bird waitlist', () => {
    expect(ended.heroBadge).toBe('Summer 2027 · Coming soon');
    expect(ended.nextDatesCta).toMatch(/Join Early-Bird Waitlist/);
    expect(ended.stickyCta).toBe('Join Early-Bird Waitlist');
    expect(ended.bookingSectionTitle).toMatch(/Summer 2027/);
  });

  it('states no 2027 dates, prices, discounts or scarcity', () => {
    for (const [key, value] of Object.entries(ended)) {
      expect({ key, value }).toEqual({ key, value: expect.not.stringMatching(UNCONFIRMED_DETAILS) });
      expect({ key, value }).toEqual({ key, value: expect.not.stringMatching(/2026/) });
    }
  });

  it('summer FAQs no longer describe Summer 2026 enrollment or checkout', () => {
    for (const faq of getSummerHubVisibleFaqs()) {
      expect(faq.answer).not.toMatch(/Summer 2026|August 2026|complete checkout/i);
    }
  });

  it('summer page keeps the waitlist link; homepage strip goes to the summer camp page', () => {
    expect(SUMMER_EARLY_BIRD_WAITLIST_PATH).toBe(
      '/contact?program=summer-programs&subject=summer-early-bird-waitlist#contact-form',
    );
    expect(COMMERCIAL_VALUE_ROUTES['/'].actionHref).toBe('/camps/summer');
  });
});

describe('IM Get Ready pages after Summer 2026', () => {
  const itIfPast = isSummerCamp2026Past() ? it : it.skip;

  itIfPast('show Summer 2027 coming soon with waitlist CTAs and no 2026 start date', () => {
    const pages = [
      copyModule.getImGetReadySeoLandingCopy(),
      copyModule.getIm1GetReadySeoLandingCopy(),
      copyModule.getIm2GetReadySeoLandingCopy(),
    ];
    const text = JSON.stringify(pages);
    expect(text).not.toMatch(/Starts July 20|Reserve (a|IM1|IM2) Spot/);
    expect(text).toMatch(/Summer 2027 · Coming soon/);
    expect(text).toMatch(/Join Early-Bird Waitlist/);
    expect(copyModule.getImGetReadyReservePath('im1')).toBe(SUMMER_EARLY_BIRD_WAITLIST_PATH);
    expect(copyModule.toComingSoonScheduleLine('Mon/Wed/Fri · 5:00–6:30 PM · Starts July 20')).toBe(
      'Mon/Wed/Fri · 5:00–6:30 PM · Summer 2027 dates coming soon',
    );
  });

  itIfPast('IM Course JSON-LD carries no 2026 schedule', () => {
    for (const id of ['imGetReady', 'im1GetReady', 'im2GetReady'] as const) {
      const schema = JSON.stringify(jsonLd.buildAcademicSeoLandingCourseSchema(id));
      expect(schema).not.toMatch(/2026-0[78]|Starts July 20|courseSchedule/);
    }
  });
});

describe('Academic summer pages after Summer 2026', () => {
  const itIfPast = isSummerCamp2026Past() ? it : it.skip;
  const START_DATE = /Starts [A-Z][a-z]+ \d{1,2}|Summer 2026|2026-0[678]/;

  itIfPast('Reading & Writing and Math Foundations show Summer 2027 with waitlist CTAs', () => {
    for (const pageId of ['readingWriting', 'mathFoundations'] as const) {
      const copy = getAcademicSeoLandingCopy(pageId);
      expect(copy.hero.eyebrow).toMatch(/^Summer 2027 · Coming soon · /);
      expect(copy.hero.ctaLabel).toMatch(/Join Early-Bird Waitlist/);
      expect(copy.mainCta.button).toMatch(/Join Early-Bird Waitlist/);
      expect(JSON.stringify([copy.hero, copy.keyDetails, copy.mainCta])).not.toMatch(START_DATE);
      expect(JSON.stringify([copy.hero, copy.mainCta])).not.toMatch(/pricing|reserve/i);
    }
  });

  itIfPast('program cards on the hub and landing pages drop 2026 start dates', () => {
    const cards = [
      getAcademicSprintPickCardMeta('read-to-prove'),
      getAcademicSprintPickCardMeta('bridge-the-gap-math'),
      getAcademicGetReadyPickCardMeta('im1'),
      buildAcademicSeoStaticProgramCard('write-to-explain'),
    ];
    for (const card of cards) {
      expect(card?.scheduleLine).toMatch(/Summer 2027 dates coming soon$/);
      expect(card?.scheduleLine).not.toMatch(START_DATE);
    }
  });

  it('hub season-ended copy names 2027 with no dates, prices or checkout', () => {
    for (const value of Object.values(academicHubPageEn.seasonEnded)) {
      expect(value).not.toMatch(UNCONFIRMED_DETAILS);
      expect(value).not.toMatch(/2026|checkout|add to cart/i);
    }
  });

  itIfPast('hub and landing Course JSON-LD carry no 2026 schedule', () => {
    const schemas = [
      buildAcademicSummerProgramsCourseItemListSchema(),
      jsonLd.buildAcademicSeoLandingCourseSchema('readingWriting'),
      jsonLd.buildAcademicSeoLandingCourseSchema('mathFoundations'),
    ];
    for (const schema of schemas) {
      expect(JSON.stringify(schema)).not.toMatch(/courseSchedule|2026-|Starts [A-Z][a-z]+ \d/);
    }
  });

  itIfPast('hub FAQ no longer tells families to add to cart', () => {
    const enroll = ACADEMIC_SUMMER_PROGRAMS_HUB_FAQS.find((faq) => faq.question === 'How do I enroll?');
    expect(enroll?.answer).toMatch(/Summer 2027/);
    expect(enroll?.answer).not.toMatch(/add to cart|checkout/i);
  });
});
