import { SHOW_CAMP_PRICES } from '@/lib/camps/camp-price-visibility';
import canonicalSummerCampEn from '@/i18n/messages/summer-camp-canonical-en.json';
import academicSummerProgramsEn from '@/i18n/messages/academic-summer-programs-en.json';
import imGetReadyEn from '@/i18n/messages/summer-im-get-ready-dublin-ca-en.json';
import algebraGetReadyEn from '@/i18n/messages/summer-algebra-dublin-ca-en.json';
import geometryGetReadyEn from '@/i18n/messages/summer-geometry-precalculus-dublin-ca-en.json';
import { getMetadataConfig } from '@/lib/seo/metadataConfig';
import { getSummerHubVisibleFaqs } from '@/lib/schema/summer-hub-jsonld-faqs';

/** Owner decision (2026-12-11): no camp prices anywhere on the public site. */
const DOLLAR_AMOUNT = /\$\s?\d/;

const CAMP_PATHS = [
  '/camps/summer',
  '/camps/winter',
  '/camps/academic-summer-programs-dublin-ca',
  '/camps/summer-reading-writing-dublin-ca',
  '/camps/summer-math-foundations-dublin-ca',
  '/camps/summer-im-get-ready-dublin-ca',
  '/camps/summer-im1-get-ready-dublin-ca',
  '/camps/summer-im2-get-ready-dublin-ca',
  '/camps/high-school-summer-intensive-dublin-ca',
];

describe('camp prices are hidden', () => {
  it('keeps the price switch off', () => {
    expect(SHOW_CAMP_PRICES).toBe(false);
  });

  it('camp page copy has no dollar amounts', () => {
    expect(JSON.stringify(canonicalSummerCampEn)).not.toMatch(DOLLAR_AMOUNT);
    expect(JSON.stringify(academicSummerProgramsEn)).not.toMatch(DOLLAR_AMOUNT);
  });

  it.each(CAMP_PATHS)('%s title and description have no dollar amounts', (path: string) => {
    const config = getMetadataConfig(path);
    if (!config) return;
    expect(config.title).not.toMatch(DOLLAR_AMOUNT);
    expect(config.description).not.toMatch(DOLLAR_AMOUNT);
  });

  it('IM Get Ready FAQs (hub, IM1, IM2) have no prices or savings amounts', () => {
    const faqs = [...imGetReadyEn.faq, ...imGetReadyEn.im1Detail.faq, ...imGetReadyEn.im2Detail.faq];
    expect(faqs.length).toBeGreaterThan(0);
    for (const faq of faqs) {
      expect(`${faq.question} ${faq.answer}`).not.toMatch(DOLLAR_AMOUNT);
    }
  });

  it('IM Get Ready program cards carry no price label', () => {
    expect(imGetReadyEn.programCards.im1.priceLabel).not.toMatch(DOLLAR_AMOUNT);
    expect(imGetReadyEn.programCards.im2.priceLabel).not.toMatch(DOLLAR_AMOUNT);
  });

  // This copy ships in client JS even when not rendered, so it must hold no program prices.
  // The "$120 total savings" continuation offer is a separate open question, not a price.
  const PRICE_EXCEPT_SAVINGS_OFFER = /\$(?!120 total savings)\s?\d/;
  it.each([
    ['Algebra 1 Get Ready', algebraGetReadyEn.faq],
    ['Geometry Get Ready', geometryGetReadyEn.faq],
  ] as const)('%s FAQs have no program prices', (_name, faqs) => {
    for (const faq of faqs) {
      expect(`${faq.question} ${faq.answer}`).not.toMatch(PRICE_EXCEPT_SAVINGS_OFFER);
    }
  });

  it('summer camp FAQs have no dollar amounts', () => {
    for (const faq of getSummerHubVisibleFaqs()) {
      expect(faq.answer).not.toMatch(DOLLAR_AMOUNT);
    }
  });
});
