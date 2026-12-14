import en from '../en.json';
import {
  applyBookAssessmentThankYouState,
  getBookAssessmentThankYouState,
} from '../bookAssessmentStates';
import type { FormThankYouContent } from '../types';
import { FREE_ASSESSMENT_BOOKING_URL } from '@/config/booking';

const base = en['book-assessment'] as FormThankYouContent;
const text = (c: FormThankYouContent) => [c.kicker ?? '', c.title, ...c.body].join(' ');

describe('book-assessment thank-you states (GGW-57)', () => {
  it('picks the state from the query string', () => {
    expect(getBookAssessmentThankYouState({})).toBe('pick-time');
    expect(getBookAssessmentThankYouState({ booked: '1' })).toBe('booked');
    expect(getBookAssessmentThankYouState({ booked: ['1'] })).toBe('booked');
    expect(getBookAssessmentThankYouState({ booked: 'yes' })).toBe('pick-time');
    expect(getBookAssessmentThankYouState({ type: 'diagnostic' })).toBe('diagnostic');
  });

  it('default state: one button to the same Cal.com event, no course buttons or highlights', () => {
    const c = applyBookAssessmentThankYouState(base, 'pick-time');
    expect(c.title).toMatch(/pick your time/i);
    expect(c.primaryCta).toEqual({
      label: 'Pick my 40-minute time',
      path: FREE_ASSESSMENT_BOOKING_URL,
      external: true,
    });
    expect(c.secondaryCta).toBeUndefined();
    expect(c.highlights).toBeUndefined();
    expect(text(c)).toMatch(/not a confirmed appointment until you pick a time/i);
  });

  it('booked state says booked and drops the not-confirmed wording', () => {
    const c = applyBookAssessmentThankYouState(base, 'booked');
    expect(c.title).toBe("You're booked.");
    expect(text(c)).toMatch(/check your email/i);
    expect(text(c)).not.toMatch(/not a confirmed appointment/i);
    expect(c.primaryCta.external).toBeUndefined();
    expect(c.secondaryCta).toBeUndefined();
  });

  it('Full Diagnostic state stays staff-arranged, with no calendar link', () => {
    const c = applyBookAssessmentThankYouState(base, 'diagnostic');
    expect(text(c)).toMatch(/\$49/);
    expect(text(c)).toMatch(/contact you within 24 hours/i);
    expect(text(c)).toMatch(/not a confirmed appointment yet/i);
    expect(c.primaryCta.path).not.toMatch(/cal\.com/);
  });
});
