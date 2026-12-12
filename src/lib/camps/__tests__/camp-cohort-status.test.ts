import {
  HIGH_SCHOOL_SUMMER_INTENSIVE_2026_COHORT,
  SUMMER_EARLY_BIRD_WAITLIST_PATH,
  SUMMER_CAMP_2026_COHORT,
  formatPastCohortLabel,
  isCohortPast,
  isHighSchoolSummerIntensive2026Past,
  isPastSummerCartItem,
  isSummerCamp2026Past,
  toDateKeyInTimeZone,
} from '@/lib/camps/cohort-status';
import { withSummerSeasonStatus } from '@/lib/camps/camp-season-overrides';
import { getCampPage } from '@/lib/camps/get-camp-page';
import {
  buildCampLandingJsonLdGraph,
  buildSummerHubEventSchema,
} from '@/lib/schema/camp-landing-jsonld';
import { buildHighSchoolSummerIntensiveCourseItemListSchema } from '@/lib/schema/high-school-summer-intensive-jsonld';

/** Fixed clocks (all instants are explicit UTC). */
const PRE_SEASON = new Date('2026-05-01T19:00:00Z'); // May 1, 2026 PT
const MID_SEASON = new Date('2026-06-20T19:00:00Z'); // Sat Jun 20, 2026 PT
const AFTER_SEASON = new Date('2026-12-10T20:00:00Z'); // Dec 10, 2026 PT ("today" for this change)

type JsonNode = Record<string, unknown>;

function graphNodes(slug: string, now: Date): JsonNode[] {
  const page = getCampPage(slug);
  expect(page).toBeDefined();
  const graph = buildCampLandingJsonLdGraph(page!, 'en', now);
  return graph['@graph'] as JsonNode[];
}

describe('cohort-status helpers', () => {
  it('derives the calendar day in America/Los_Angeles, not UTC', () => {
    // 06:30 UTC on Jul 25 is still 23:30 PDT on Jul 24.
    expect(toDateKeyInTimeZone(new Date('2026-07-25T06:30:00Z'))).toBe('2026-07-24');
    expect(toDateKeyInTimeZone(new Date('2026-07-25T07:30:00Z'))).toBe('2026-07-25');
  });

  it('keeps a cohort current through its final local day', () => {
    const lastEveningPt = new Date('2026-07-25T06:30:00Z'); // Jul 24, 23:30 PDT
    const nextMorningPt = new Date('2026-07-25T15:00:00Z'); // Jul 25, 08:00 PDT
    expect(isCohortPast('2026-07-24', lastEveningPt)).toBe(false);
    expect(isCohortPast('2026-07-24', nextMorningPt)).toBe(true);
  });

  it('accepts ISO date-times by their local date part', () => {
    expect(isCohortPast('2026-07-31T17:00:00-08:00', AFTER_SEASON)).toBe(true);
    expect(isCohortPast('2026-07-31T17:00:00-08:00', PRE_SEASON)).toBe(false);
  });

  it('treats a confirmed future (2027) cohort as not past', () => {
    expect(isCohortPast('2027-07-30', AFTER_SEASON)).toBe(false);
  });

  it('never invents closure from an unparseable date', () => {
    expect(isCohortPast('TBD', AFTER_SEASON)).toBe(false);
  });

  it('flags Summer 2026 hub and HS intensive as past on 2026-12-10, open before the season', () => {
    expect(SUMMER_CAMP_2026_COHORT.endDate).toBe('2026-07-31');
    expect(HIGH_SCHOOL_SUMMER_INTENSIVE_2026_COHORT.endDate).toBe('2026-07-24');
    expect(isSummerCamp2026Past(AFTER_SEASON)).toBe(true);
    expect(isHighSchoolSummerIntensive2026Past(AFTER_SEASON)).toBe(true);
    expect(isSummerCamp2026Past(PRE_SEASON)).toBe(false);
    expect(isHighSchoolSummerIntensive2026Past(PRE_SEASON)).toBe(false);
  });

  it('labels past cohorts explicitly', () => {
    expect(formatPastCohortLabel(SUMMER_CAMP_2026_COHORT)).toBe('Summer 2026 — ended');
  });
});

describe('isPastSummerCartItem (checkout guard)', () => {
  it('blocks saved Summer 2026 items, including legacy items without cohortEndDate', () => {
    expect(isPastSummerCartItem({ type: 'summer-camp' }, AFTER_SEASON)).toBe(true);
    expect(
      isPastSummerCartItem({ type: 'summer-camp', cohortEndDate: '2026-07-31' }, AFTER_SEASON),
    ).toBe(true);
  });

  it('allows a confirmed future cohort and non-seasonal items', () => {
    expect(
      isPastSummerCartItem({ type: 'summer-camp', cohortEndDate: '2027-07-30' }, AFTER_SEASON),
    ).toBe(false);
    expect(isPastSummerCartItem({ type: 'course' }, AFTER_SEASON)).toBe(false);
    expect(isPastSummerCartItem({}, AFTER_SEASON)).toBe(false);
  });

  it('allows Summer 2026 items before the season ends', () => {
    expect(isPastSummerCartItem({ type: 'summer-camp' }, PRE_SEASON)).toBe(false);
  });
});

describe('withSummerSeasonStatus (/camps/[slug])', () => {
  it('leaves the page untouched while the season is upcoming', () => {
    const page = getCampPage('math-olympiad-camp-dublin-ca')!;
    expect(withSummerSeasonStatus(page, PRE_SEASON)).toBe(page);
  });

  it('shows Summer 2027 coming soon and routes CTAs to the early-bird waitlist after it ends', () => {
    const page = getCampPage('math-olympiad-camp-dublin-ca')!;
    expect(page.formConfig.enrollCta).toBeDefined();
    const ended = withSummerSeasonStatus(page, AFTER_SEASON);

    const waitlist = { label: 'Join Early-Bird Waitlist', href: SUMMER_EARLY_BIRD_WAITLIST_PATH };
    expect(ended.badges?.[0]?.text).toBe('Summer 2027 · Coming soon');
    expect(ended.primaryCta).toEqual(waitlist);
    expect(ended.stickyCtaButton).toEqual(waitlist);
    expect(ended.formConfig.enrollCta).toBeUndefined();

    const rowText = ended.scheduleRows.map((r) => r.primary).join(' | ');
    expect(rowText).toContain('Summer 2027 · Coming soon');
    expect(rowText).not.toMatch(/2026/);
    expect(rowText).not.toContain('add to cart');
    // Curriculum / program copy is unchanged.
    expect(ended.programCards).toBe(page.programCards);
    expect(ended.slug).toBe(page.slug);
  });

  it('no CTA on any summer camp landing page points at checkout or the hub booking grid once ended', () => {
    for (const slug of [
      'ai-studio-dublin-ca',
      'robotics-camp-dublin-ca',
      'game-development-camp-dublin-ca',
      'math-olympiad-camp-dublin-ca',
      'robotics-full-day-dublin-ca',
      'young-authors-camp-dublin-ca',
    ]) {
      const ended = withSummerSeasonStatus(getCampPage(slug)!, AFTER_SEASON);
      const hrefs = [
        ended.primaryCta.href,
        ended.stickyCtaButton.href,
        ended.formConfig.enrollCta?.href,
      ].filter((h): h is string => typeof h === 'string');
      for (const href of hrefs) {
        expect(href).not.toMatch(/checkout|cart|\/camps\/summer/);
      }
    }
  });
});

describe('camp landing JSON-LD vs. cohort dates', () => {
  it('past season: Events keep explicit dates but carry no Offer; Course has no Offer', () => {
    const nodes = graphNodes('ai-studio-dublin-ca', AFTER_SEASON);
    const events = nodes.filter((n) => n['@type'] === 'Event');
    const course = nodes.find((n) => n['@type'] === 'Course')!;
    expect(events.length).toBeGreaterThan(0);
    for (const event of events) {
      expect(event.startDate).toMatch(/^2026-/);
      expect(event.endDate).toMatch(/^2026-/);
      expect(event.offers).toBeUndefined();
    }
    expect(course.offers).toBeUndefined();
    expect(JSON.stringify(nodes)).not.toContain('https://schema.org/InStock');
  });

  it('mid-season: only weeks that already ended lose their Offer', () => {
    const events = graphNodes('ai-studio-dublin-ca', MID_SEASON).filter(
      (n) => n['@type'] === 'Event',
    );
    const ended = events.filter((e) => String(e.endDate) < '2026-06-20');
    const upcoming = events.filter((e) => String(e.endDate) >= '2026-06-20');
    expect(ended.length).toBeGreaterThan(0);
    expect(upcoming.length).toBeGreaterThan(0);
    for (const e of ended) expect(e.offers).toBeUndefined();
    for (const e of upcoming) {
      expect(e.offers).toMatchObject({ availability: 'https://schema.org/InStock' });
    }
  });

  it('upcoming season stays bookable (InStock Offers)', () => {
    const nodes = graphNodes('ai-studio-dublin-ca', PRE_SEASON);
    const course = nodes.find((n) => n['@type'] === 'Course')!;
    const event = nodes.find((n) => n['@type'] === 'Event')!;
    expect(course.offers).toMatchObject({ availability: 'https://schema.org/InStock' });
    expect(event.offers).toMatchObject({ availability: 'https://schema.org/InStock' });
  });

  it('math olympiad (tiered) events drop Offers once past', () => {
    const events = graphNodes('math-olympiad-camp-dublin-ca', AFTER_SEASON).filter(
      (n) => n['@type'] === 'Event',
    );
    expect(events).toHaveLength(12);
    for (const e of events) expect(e.offers).toBeUndefined();
  });
});

describe('summer hub Event JSON-LD', () => {
  it('past season: explicit dates, no Offer', () => {
    const event = buildSummerHubEventSchema('en', AFTER_SEASON);
    expect(event['@type']).toBe('Event');
    expect(event.startDate).toBe('2026-06-08T09:00:00-08:00');
    expect(event.endDate).toBe('2026-07-31T17:00:00-08:00');
    expect(event.offers).toBeUndefined();
  });

  it('upcoming season: InStock Paid Offer without a published price', () => {
    const event = buildSummerHubEventSchema('en', PRE_SEASON);
    expect(event.offers).toMatchObject({
      '@type': 'Offer',
      availability: 'https://schema.org/InStock',
      category: 'Paid',
    });
    expect((event.offers as JsonNode).price).toBeUndefined();
  });
});

describe('high school summer intensive Course JSON-LD', () => {
  type ListItem = { item: JsonNode };

  it('past cohort: keeps the 2026 schedule dates, drops offers', () => {
    const schema = buildHighSchoolSummerIntensiveCourseItemListSchema(AFTER_SEASON);
    const items = schema.itemListElement as ListItem[];
    expect(items).toHaveLength(6);
    for (const { item } of items) {
      expect(item.offers).toBeUndefined();
      expect(item.courseSchedule).toMatchObject({
        startDate: '2026-06-15',
        endDate: '2026-07-24',
      });
    }
  });

  it('upcoming cohort keeps its Offer', () => {
    const schema = buildHighSchoolSummerIntensiveCourseItemListSchema(PRE_SEASON);
    const items = schema.itemListElement as ListItem[];
    for (const { item } of items) {
      expect(item.offers).toEqual([expect.objectContaining({ '@type': 'Offer' })]);
    }
  });
});
