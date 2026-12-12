import type { CampLandingPage, CampScheduleRow } from './camp-types';
import {
  SUMMER_2027_COMING_SOON_BADGE,
  SUMMER_2027_DATES_COMING_SOON,
  SUMMER_2027_WAITLIST_CTA,
  SUMMER_CAMP_2026_COHORT,
  SUMMER_EARLY_BIRD_WAITLIST_PATH,
  isSummerCamp2026Past,
} from './cohort-status';
import { CAMP_SLUG_TO_PROGRAM_ID } from '@/lib/schema/camp-landing-jsonld';

function endedScheduleRows(rows: readonly CampScheduleRow[]): readonly CampScheduleRow[] {
  return rows.map((row) => {
    if (row.label === 'Season' && row.primary.includes(SUMMER_CAMP_2026_COHORT.label)) {
      return { ...row, primary: `${SUMMER_2027_COMING_SOON_BADGE} — ${SUMMER_2027_DATES_COMING_SOON.toLowerCase()}` };
    }
    if (row.label === 'Enrollment' && row.primary.includes('/camps/summer')) {
      return {
        ...row,
        primary: 'Join the Summer 2027 early-bird waitlist — we will contact you when dates are confirmed',
      };
    }
    return row;
  });
}

/**
 * Summer STEAM landing pages (`/camps/[slug]`) after the Summer 2026 season ends:
 * show "Summer 2027 · Coming soon", drop the hub "Enroll" link and the 2026 weeks, and point
 * every CTA at the early-bird waitlist (same as the summer hub). No 2027 dates or prices.
 * Curriculum/program copy is untouched; URL stays evergreen.
 */
export function withSummerSeasonStatus(
  page: CampLandingPage,
  now: Date = new Date(),
): CampLandingPage {
  if (!(page.slug in CAMP_SLUG_TO_PROGRAM_ID)) return page;
  if (!isSummerCamp2026Past(now)) return page;

  const { enrollCta: _enrollCta, ...formConfig } = page.formConfig;
  const waitlistCta = { label: SUMMER_2027_WAITLIST_CTA, href: SUMMER_EARLY_BIRD_WAITLIST_PATH };

  return {
    ...page,
    badges: [{ text: SUMMER_2027_COMING_SOON_BADGE }, ...(page.badges ?? [])],
    primaryCta: waitlistCta,
    scheduleRows: endedScheduleRows(page.scheduleRows),
    formConfig,
    stickyCtaText: `${SUMMER_2027_COMING_SOON_BADGE}. Join the early-bird waitlist to hear first.`,
    stickyCtaButton: waitlistCta,
  };
}
