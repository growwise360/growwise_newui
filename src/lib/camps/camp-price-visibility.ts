/**
 * Camp prices are not shown anywhere on the public site (owner decision, 2026-12-11).
 *
 * Covers every camp and summer/winter program: STEAM camps, academic summer sprints,
 * IM Get Ready cohorts, the High School Summer Intensive and winter camp workshops.
 * Pricing data stays in code because the cart and checkout need it to charge;
 * only the marketing pages, structured data and copy are price-free.
 *
 * To show camp prices again, set this to `true` (and restore any price text removed from copy).
 */
export const SHOW_CAMP_PRICES = false;
