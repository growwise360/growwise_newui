import type { FormThankYouContent } from './types';

/**
 * /book-assessment/thank-you has three states (GGW-57):
 * - default (en.json "book-assessment"): details saved, pick your time in Cal.com
 * - booked (?booked=1): Cal.com confirmed the booking
 * - diagnostic (?type=diagnostic): $49 Full Diagnostic, arranged by staff
 * The page metadata always comes from en.json (the page is noindex).
 */
export type BookAssessmentThankYouState = 'pick-time' | 'booked' | 'diagnostic';

export function getBookAssessmentThankYouState(params: {
  booked?: string | string[];
  type?: string | string[];
}): BookAssessmentThankYouState {
  const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  if (first(params.booked) === '1') return 'booked';
  if (first(params.type) === 'diagnostic') return 'diagnostic';
  return 'pick-time';
}

type StateOverride = Pick<FormThankYouContent, 'title' | 'kicker' | 'body' | 'primaryCta' | 'backLink'>;

export const BOOK_ASSESSMENT_BOOKED: StateOverride = {
  kicker: 'Booking confirmed.',
  title: "You're booked.",
  body: [
    'Check your email for the time and details of your free 40-minute assessment.',
    'Need a different time? Use the reschedule link in that email.',
  ],
  primaryCta: { label: 'Back to GrowWise home', path: '/' },
  backLink: { label: 'Book for another child', path: '/book-assessment' },
};

export const BOOK_ASSESSMENT_DIAGNOSTIC: StateOverride = {
  kicker: 'Submission completed successfully.',
  title: "Request received. We'll contact you about the Full Diagnostic.",
  body: [
    'Thanks for choosing the 60-minute Full Diagnostic ($49). Our team will contact you within 24 hours to set a time and confirm payment.',
    'This is not a confirmed appointment yet.',
  ],
  primaryCta: { label: 'Back to GrowWise home', path: '/' },
  backLink: { label: 'Back to assessment page', path: '/book-assessment' },
};

export function applyBookAssessmentThankYouState(
  base: FormThankYouContent,
  state: BookAssessmentThankYouState,
): FormThankYouContent {
  if (state === 'booked') return { ...base, ...BOOK_ASSESSMENT_BOOKED, highlights: undefined, secondaryCta: undefined };
  if (state === 'diagnostic') {
    return { ...base, ...BOOK_ASSESSMENT_DIAGNOSTIC, highlights: undefined, secondaryCta: undefined };
  }
  return base;
}
