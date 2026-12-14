/**
 * Cal.com booking for the free 40-minute assessment (GGW-57).
 *
 * One place for the link so the /book-assessment calendar, the thank-you page
 * and any later link (self-check, emails) all point at the same event.
 * Never add name or email to these URLs: our pages and analytics must not
 * carry a parent's personal details in a link.
 */
export const CAL_ORIGIN = 'https://app.cal.com';
export const CAL_EMBED_SCRIPT_SRC = 'https://app.cal.com/embed/embed.js';

/** Cal.com username/event slug for the free 40-minute assessment. */
export const FREE_ASSESSMENT_CAL_LINK = 'assessmentwithgw/assessment';

/** Public booking page for the same event (plain link, no prefill). */
export const FREE_ASSESSMENT_BOOKING_URL = `https://cal.com/${FREE_ASSESSMENT_CAL_LINK}`;
