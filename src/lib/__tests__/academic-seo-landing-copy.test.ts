import { ACADEMIC_SEO_LANDING_PAGE_IDS } from '@/lib/academic-seo-landing-config';
import {
  countAcademicSeoLandingCopyWords,
  getAcademicSeoLandingCopy,
} from '@/lib/academic-seo-landing-copy';

const MIN_VISIBLE_COPY_WORDS = 600;

describe('academic-seo-landing-copy', () => {
  const standardPageIds = ACADEMIC_SEO_LANDING_PAGE_IDS.filter(
    (id) => id !== 'imGetReady' && id !== 'im1GetReady' && id !== 'im2GetReady',
  );

  it.each(standardPageIds)(
    '%s has at least %i words of visible copy',
    (pageId) => {
      const copy = getAcademicSeoLandingCopy(pageId);
      expect(countAcademicSeoLandingCopyWords(copy)).toBeGreaterThanOrEqual(MIN_VISIBLE_COPY_WORDS);
    },
  );

  // GGW-53: no other credits, so the "$120 savings" continuation offer is gone.
  it.each(['algebra', 'geometry'] as const)('%s keeps the cost FAQ with no savings offer', (pageId) => {
    const copy = getAcademicSeoLandingCopy(pageId);
    expect(copy).not.toHaveProperty('thankYouBenefit');
    expect(copy.faq.some((item) => item.question.toLowerCase().includes('thank-you'))).toBe(false);
    expect(copy.faq.some((item) => item.question.toLowerCase().includes('how much'))).toBe(true);
    expect(JSON.stringify(copy)).not.toMatch(/\$120/);
  });
});
