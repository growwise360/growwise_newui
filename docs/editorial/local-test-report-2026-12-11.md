# GrowWise local test report

> Update: The 24-article implementation is now complete locally. See the [implementation and validation report](december-implementation-report-2026-12-11.md) for current status. The findings below preserve the earlier planning/review/test stage.

Date: December 11, 2026, Pacific Time.

Preview: http://127.0.0.1:3017/growwise-blogs

Mode: Next.js 16.2.0 development server, webpack, mock content API. Port 3000 belongs to the separate LMS application and was left running. GrowWise was started directly through the Next CLI, avoiding the npm dev script that kills a process on port 3000.

## Scope

This run validates existing website pages and the current assessment flow. The 24 new articles in the editorial plan have not been implemented. The proposed first essay URL, `/growwise-blogs/high-school-essay-writing-format`, returned HTTP 404, consistent with that status. No new blog content was published.

The browser checks use synthetic fixtures. Assessment submissions were intercepted and fulfilled in the browser. The separate desktop/mobile audit and full blog-to-assessment journey also intercepted every POST and blocked external browser requests. These results do not verify CRM delivery, email/SMS delivery, CAPTCHA service integration, payments, or production behavior.

## Passed

| Check | Result |
| --- | --- |
| Focused Jest validation | 5 suites, 28 tests passed: editorial blog collection, SEO-manager collection, legacy redirects, assessment request wording, and optional SMS consent. |
| Focused blog Jest rerun after pagination repair | 2 suites, 12 tests passed; these are a subset of the 28, not 12 additional tests. |
| Chromium browser specs | 4 passed: index-to-article navigation, mobile pagination boundaries/navigation, mocked free assessment submission, and assessment positioning/diagnostic/Growy controls. |
| Desktop/mobile page checks | 12 passed: six existing routes at 1440px and 390px. HTTP 200, one visible H1, no uncaught page-level JavaScript exceptions, no document-level horizontal overflow, and parseable rendered JSON-LD. Console warnings are listed separately below. |
| English context in intake | Subject English and the supplied essay-writing concern were preserved; grade remained empty when not selected. |
| Math context in intake | Subject Math was preserved; grade remained empty when not selected. |
| Full mobile conversion journey | Existing English blog → English hub → reader selects Grade 10 → English assessment → mocked request → request-received confirmation. Payload retained English, Grade 10, Free 30-Minute Assessment, and both SMS/communications consent values as false. |
| English service page | Grades 3–12 headline and high-school English section rendered. |
| Blog page 2 canonical | `https://growwiseschool.org/growwise-blogs?page=2`. |
| Retired reading-blog alias | HTTP 308 to `/resources/reading-fluency-vs-comprehension`. |
| Existing free PDF | Direct file request returned HTTP 200, `application/pdf`, 1,253,797 bytes, and `%PDF-1.4` signature, without login. The resource-page download-click path was not tested in this run. |
| Scoped ESLint | Passed for the blog-index page and two touched browser spec files. |
| Scoped whitespace validation | `git diff --check` passed for the touched website/test files. |

The desktop/mobile audit checked the blog index, an existing English/AI-writing article, the English hub, English assessment intake, Math assessment intake, and the SAT program page. It validates the checks named above; it is not a comprehensive accessibility audit or external structured-data eligibility test.

## Problems found and corrected

1. **Mobile pagination was clipped.** A full-page screenshot showed numbered links outside the visible 390px content area even though document width equaled viewport width. The width check alone missed the clipping. The paginator now wraps, has a named navigation landmark, and keeps its links within the mobile viewport. A browser regression test checks every pagination link's bounds and navigates to page 2. The repaired control was visually inspected.
2. **Blog navigation spec expected old link text.** Page 1 now uses “Read parent guide.” The spec now follows that actual link and verifies that the article opens.
3. **Assessment spec expected old plan wording.** Updated the assertion to the existing “brief written next-step plan” wording. Preserved the request-received assertion that was already changed before this work.

No other pre-existing website edits were reverted or committed.

## Confirmed remaining observations

- **Header hydration warning:** React reports a server/client attribute mismatch in the Resources → Blog dropdown active-state classes on a fresh blog-page load. This is a console hydration warning, not an uncaught page exception, so the page-error-only audit did not capture it. It remains unresolved and means this is not a warning-free run.
- **Duplicate assessment actions:** The existing blog-index conversion section displays two “Book Free Assessment” buttons pointing to the same assessment destination. This is a CRO follow-up; both the wording and action hierarchy deserve review.
- **Footer image warnings:** Next.js reports aspect-ratio warnings for external ActivityHero and 6crickets badge images. These remain unresolved.
- **Development tooling warnings:** Next.js reports the middleware-to-proxy deprecation; Browserslist reports outdated browser data. Dependencies and routing conventions were not migrated during this test.

## Not run or not established

- Production build, repository-wide TypeScript checking, repository-wide lint, full Jest suite, and complete Playwright suite.
- Production-mode hydration behavior or external search-engine rich-result validation.
- The 24 proposed articles, their PDFs, or the CRO recommendations as implemented pages.
- Live CRM, email, SMS, payment, or assessment fulfillment.
- Ranking, AI citation visibility, conversion lift, or revenue attribution.

## Files changed in this test run

- `growwise_newui/src/app/[locale]/growwise-blogs/page.tsx`: responsive pagination and named navigation landmark only; existing edits in this file were preserved.
- `growwise_newui/e2e/specs/about-and-blogs.spec.ts`: actual card-link navigation and mobile-pagination regression coverage.
- `growwise_newui/e2e/specs/book-assessment.spec.ts`: one stale wording assertion updated; earlier unrelated edits preserved.
- This report and evidence files under `docs/editorial/evidence/local-2026-12-11/`.

## Evidence

- [Desktop/mobile results](evidence/local-2026-12-11/ui-checks.json)
- [Blog-index results after repair](evidence/local-2026-12-11/pagination-ui-checks.json)
- [Full mobile conversion result](evidence/local-2026-12-11/conversion-check.json)
- [Repaired mobile pagination](evidence/local-2026-12-11/mobile-pagination.png)
- [Mobile blog index](evidence/local-2026-12-11/mobile-blog-index.png)
- [Desktop English assessment](evidence/local-2026-12-11/desktop-english-assessment.png)
- [Mobile confirmation](evidence/local-2026-12-11/mobile-conversion-confirmation.png)

The preview server was left running for manual review. These are development and mocked-flow results, not production-release approval.
