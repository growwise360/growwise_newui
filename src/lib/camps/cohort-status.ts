/**
 * Shared "is this cohort over?" logic for seasonal camp / intensive offers.
 *
 * - Dates are compared as calendar days in the Dublin, CA campus timezone (America/Los_Angeles).
 * - A cohort is past only once its end date is strictly before "today" in that timezone
 *   (the final day of a session still counts as current).
 * - `now` is injectable everywhere so Jest can pin the clock.
 *
 * Do not add future cohorts here unless dates/prices are confirmed by the business.
 */
import { SUMMER_CAMP_WEEK_ISO_RANGES_2026 } from '@/lib/summer-camp-week-calendar';

export const CAMP_COHORT_TIME_ZONE = 'America/Los_Angeles';

/**
 * Summer early-bird waitlist: the contact form with program + subject prefilled
 * (Contact.tsx allowlist). Used by the homepage strip and the main summer camp page.
 */
export const SUMMER_EARLY_BIRD_WAITLIST_PATH =
  '/contact?program=summer-programs&subject=summer-early-bird-waitlist#contact-form';

export type CampCohort = {
  /** Visible season name, e.g. "Summer 2026". */
  readonly label: string;
  /** YYYY-MM-DD (local campus date). */
  readonly startDate: string;
  /** YYYY-MM-DD (local campus date). */
  readonly endDate: string;
};

const lastSummerWeek = SUMMER_CAMP_WEEK_ISO_RANGES_2026[SUMMER_CAMP_WEEK_ISO_RANGES_2026.length - 1];

/** `/camps/summer` hub + `/camps/[slug]` STEAM camp weeks (Mon Jun 8 – Fri Jul 31, 2026). */
export const SUMMER_CAMP_2026_COHORT: CampCohort = {
  label: 'Summer 2026',
  startDate: SUMMER_CAMP_WEEK_ISO_RANGES_2026[0].startDate,
  endDate: lastSummerWeek.endDate,
};

/** `/camps/high-school-summer-intensive-dublin-ca` — 6 weeks, Jun 15 – Jul 24, 2026. */
export const HIGH_SCHOOL_SUMMER_INTENSIVE_2026_COHORT: CampCohort = {
  label: 'Summer 2026',
  startDate: '2026-06-15',
  endDate: '2026-07-24',
};

const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}/;

/** Calendar date (YYYY-MM-DD) for `now` in the given IANA timezone. */
export function toDateKeyInTimeZone(now: Date, timeZone: string = CAMP_COHORT_TIME_ZONE): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const get = (type: 'year' | 'month' | 'day'): string =>
    parts.find((p) => p.type === type)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')}`;
}

/**
 * True when the cohort's end date (YYYY-MM-DD, or an ISO string whose date part is the local
 * campus date) is before today in America/Los_Angeles.
 * Unparseable end dates are treated as not past (fail open for display, never invent closure).
 */
export function isCohortPast(endDate: string, now: Date = new Date()): boolean {
  const match = DATE_KEY_RE.exec(endDate.trim());
  if (!match) return false;
  return match[0] < toDateKeyInTimeZone(now);
}

/** "Summer 2026 — ended" */
export function formatPastCohortLabel(cohort: Pick<CampCohort, 'label'>): string {
  return `${cohort.label} — ended`;
}

/** Hub + child STEAM camp pages share one season. */
export function isSummerCamp2026Past(now: Date = new Date()): boolean {
  return isCohortPast(SUMMER_CAMP_2026_COHORT.endDate, now);
}

/**
 * Summer 2027 is not scheduled yet: once Summer 2026 has ended, academic summer pages show
 * this badge, drop 2026 start dates and point every booking CTA at the early-bird waitlist.
 * No 2027 dates or prices until the business confirms them.
 */
export const SUMMER_2027_COMING_SOON_BADGE = 'Summer 2027 · Coming soon';
export const SUMMER_2027_WAITLIST_CTA = 'Join Early-Bird Waitlist';
export const SUMMER_2027_DATES_COMING_SOON = 'Summer 2027 dates coming soon';

/** "Mon/Wed/Fri · 5:00–6:30 PM · Starts July 20" → "Mon/Wed/Fri · 5:00–6:30 PM · Summer 2027 dates coming soon". */
export function toSummer2027ScheduleLine(scheduleLine: string): string {
  const withoutStart = scheduleLine.replace(/\s*·\s*Starts [A-Z][a-z]+ \d{1,2}\b/, '');
  return `${withoutStart} · ${SUMMER_2027_DATES_COMING_SOON}`;
}

/** Season-aware schedule line: unchanged while Summer 2026 is current. */
export function summerScheduleLine(scheduleLine: string, now: Date = new Date()): string {
  return isSummerCamp2026Past(now) ? toSummer2027ScheduleLine(scheduleLine) : scheduleLine;
}

export function isHighSchoolSummerIntensive2026Past(now: Date = new Date()): boolean {
  return isCohortPast(HIGH_SCHOOL_SUMMER_INTENSIVE_2026_COHORT.endDate, now);
}

/** Minimal cart-item shape (keeps this module free of React/context imports). */
export type CohortCartItemLike = {
  readonly type?: string;
  /** YYYY-MM-DD end of the cohort the item books. Set by new summer cart items. */
  readonly cohortEndDate?: string;
};

/**
 * Summer cart items (`type: 'summer-camp'` — STEAM hub and academic summer panels) whose cohort has ended.
 * Items saved before `cohortEndDate` existed can only be Summer 2026 bookings (no other summer data has
 * ever shipped), so they fall back to the Summer 2026 season end.
 */
export function isPastSummerCartItem(item: CohortCartItemLike, now: Date = new Date()): boolean {
  if (item.type !== 'summer-camp') return false;
  const endDate = item.cohortEndDate ?? SUMMER_CAMP_2026_COHORT.endDate;
  return isCohortPast(endDate, now);
}
