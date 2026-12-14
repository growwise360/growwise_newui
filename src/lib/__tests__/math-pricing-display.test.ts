import {
  MATH_TRIAL_SESSION_FEE_USD,
  buildHighSchoolMetaDescription,
  formatTrialSessionFeeLabel,
} from '@/lib/math-pricing-display';
import { MATH_HUB_COPY } from '@/lib/math-hub-copy';
import { KUMON_ALTERNATIVE_DUBLIN_CA_FAQS } from '@/data/resources/kumon-alternative-dublin-ca';
import { RSM_ALTERNATIVE_DUBLIN_CA_FAQS } from '@/data/resources/rsm-alternative-dublin-ca';
import { MATHNASIUM_ALTERNATIVE_DUBLIN_PLEASANTON_FAQS } from '@/data/resources/mathnasium-alternative-dublin-pleasanton';

describe('math-pricing-display', () => {
  it('trial fee label matches constant', () => {
    expect(formatTrialSessionFeeLabel()).toBe(`$${MATH_TRIAL_SESSION_FEE_USD}`);
  });

  it('meta description reflects high school course coverage', () => {
    expect(buildHighSchoolMetaDescription()).toContain('Algebra 1');
    expect(buildHighSchoolMetaDescription()).toContain('AP Precalculus');
    expect(buildHighSchoolMetaDescription()).toContain('Calculus');
  });
});

// GGW-53: in-person class prices are shared only in private offers, never on public pages.
describe('no public monthly class prices (GGW-53)', () => {
  const MONTHLY_PRICE = /\$\d{2,4}\s?(?:\/\s?mo\b|\/\s?month|per month)|monthly tuition/i;

  it('math hub copy carries no monthly prices', () => {
    expect(JSON.stringify(MATH_HUB_COPY)).not.toMatch(MONTHLY_PRICE);
  });

  it.each([
    ['Kumon', KUMON_ALTERNATIVE_DUBLIN_CA_FAQS],
    ['RSM', RSM_ALTERNATIVE_DUBLIN_CA_FAQS],
    ['Mathnasium', MATHNASIUM_ALTERNATIVE_DUBLIN_PLEASANTON_FAQS],
  ] as const)('%s comparison page states no GrowWise monthly tuition', (_name, faqs) => {
    for (const { answer } of faqs) {
      expect(answer).not.toMatch(/GrowWise (?:is|monthly tuition is) \$\d/i);
      expect(answer).not.toMatch(/Monthly tuition is \$\d/);
    }
  });
});
