/**
 * /enroll and /enroll-academic are enrollment INQUIRIES: staff call the family
 * back before anything is booked or paid. Copy must say "request/inquiry",
 * never "enrolled/registered". Real registration happens later (the
 * `?program=` stepper or checkout), where child details and postal code are collected.
 */

/** Required: lets GrowWise contact the family about this one inquiry (operational). */
export const ENROLL_INQUIRY_CONTACT_CONSENT_LABEL =
  'I agree to the Terms & Conditions and Privacy Policy, and to be contacted by GrowWise about this inquiry.';

/** Optional, unchecked by default: ongoing marketing, separate from the inquiry follow-up. */
export const ENROLL_INQUIRY_MARKETING_LABEL =
  'Optional: Send me occasional GrowWise program updates and educational content. I can unsubscribe anytime.';
