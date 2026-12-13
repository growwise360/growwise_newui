import {
  ELEMENTARY_TRIAL,
  HIGH_SCHOOL_TRIAL,
  MIDDLE_SCHOOL_TRIAL,
} from '@/lib/math-program-trial-copy';
import { ELEMENTARY_ENGLISH_TRIAL } from '@/lib/english-program-trial-copy';
import {
  buildMiddleSchoolTrialFaqAnswer,
  buildMiddleSchoolTrialVsMonthlyFaqAnswer,
} from '@/lib/math-pricing-display';

// GGW-53: no credits. The $45 trial is a paid session on its own and is never
// credited or waived toward enrollment.
const CREDIT_WORDING = /credit|waive|within 7 days/i;

describe('math-program-trial-copy', () => {
  const trials = [ELEMENTARY_TRIAL, MIDDLE_SCHOOL_TRIAL, HIGH_SCHOOL_TRIAL, ELEMENTARY_ENGLISH_TRIAL] as const;

  it.each(trials.map((t) => [t.sessionTitle, t]))(
    '%s states the $45 fee with no credit or waiver promise',
    (_title, config) => {
      expect(config.feeNote).toMatch(/\$45/);
      expect(config.feeNote).not.toMatch(CREDIT_WORDING);
      expect(config.footnote).not.toMatch(CREDIT_WORDING);
      expect(config.enrollPath).toBe('/enroll-academic');
    },
  );

  it('middle school trial FAQ answers make no credit or waiver promise', () => {
    expect(buildMiddleSchoolTrialFaqAnswer()).toMatch(/\$45/);
    expect(buildMiddleSchoolTrialFaqAnswer()).not.toMatch(CREDIT_WORDING);
    expect(buildMiddleSchoolTrialVsMonthlyFaqAnswer()).not.toMatch(CREDIT_WORDING);
  });
});
