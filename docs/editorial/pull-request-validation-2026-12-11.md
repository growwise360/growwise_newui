# December learning guides: pull request validation

December 11, 2026 (Pacific Time). `feat/december-learning-guides` → `dev`, based on `f438c03aa` (PR #410 merge). Validation ran in an isolated checkout with locked dependencies; the original checkout and unrelated edits were preserved.

The PR adds 24 original high-school English, Math, SAT, and ACT guidance articles; 24 direct-access student PDFs; 11 separate worked keys; and 24 covers. Contextual/related links, service hubs, the public route registry, sitemap, and `llms.txt` connect the collection. Editable sources and reproducible resource scripts are included.

The tested handoff required the high-school English section and matching metadata/FAQs, optional unchecked SMS consent, and request-received confirmation. These supporting changes are included. English locale normalization delegates to next-intl to avoid redirecting its internal rewrites. Free lead events record advertised assessment price separately instead of a fixed 49-dollar value.

## Validation

| Check | Result | Evidence | Follow-up |
| --- | --- | --- | --- |
| Locked install | PASS; lockfile unchanged | No new website dependencies | — |
| Production build | PASS; 283 static pages | [Build log](evidence/december-implementation/pr-production-build.log) | Existing config skips type validation |
| Full Jest with coverage | PASS; 131 suites, 925 tests | [Coverage run](evidence/december-implementation/pr-full-jest-coverage.log) | CI can rerun independently |
| Changed TS/TSX files and Next config lint | PASS; no errors | [ESLint log](evidence/december-implementation/pr-eslint.log) | Existing Browserslist age notice remains |
| All 24 articles on desktop/mobile | PASS; 48 checks; no page exceptions, hydration warnings, or document overflow | [Browser results](evidence/december-implementation/browser-validation.json) | Local production build; external browser requests blocked |
| Rendered metadata and schema | PASS; title, description, non-www canonical, OG title/description/image, index/follow, one H1, BlogPosting and visible FAQ parity | [Audit assertions](../../scripts/validate-december-blog-browser.cjs) | No live ranking or rich-result eligibility claim |
| Internal routes and assets | PASS; 97 valid targets return 200; four unknown targets return 404 | [HTTP inventory](evidence/december-implementation/browser-validation.json) | No new broken target found in the audited collection |
| Robots, sitemaps, llms | PASS; endpoints accessible; each new URL appears once in blog sitemap and appears in llms | [Browser run](evidence/december-implementation/pr-browser.log) | Existing discovery rules preserved |
| OG image and covers | PASS; real image responses | [HTTP inventory](evidence/december-implementation/browser-validation.json) | — |
| Unknown-route behavior | PASS; /random-test-url, /abc123, /academic/not-real-page, and unknown blog return 404 | [Browser results](evidence/december-implementation/browser-validation.json) | No homepage fallback |
| Printable resources | PASS; 35 PDFs, 57 pages, 28 independent math checks | [Resource results](evidence/december-implementation/resource-validation.json) | All five contact sheets exactly match visually reviewed originals |
| Mobile PDF click | PASS; expected filename and one student-resource click event | [Browser run](evidence/december-implementation/pr-browser.log) | Click intent and actual download delivery checked separately |
| New-article conversion | PASS; essay → English → Grade 10 → mocked free assessment → request received; optional consents false and price zero | [Conversion results](evidence/december-implementation/conversion-check.json) | No live CRM/email/SMS/CAPTCHA validation |
| Existing Chromium regressions | PASS; five tests for About, discovery, pagination, assessment and diagnostic/Growy | [Playwright log](evidence/december-implementation/pr-playwright-regressions.log) | Full Playwright suite not run |
| Official external sources | PASS; all 16 returned 200 in source verification | [URL results](evidence/december-implementation/external-links.json) | Recheck mutable policies before future updates |
| Repository-wide TypeScript | Existing failure; base 2713 error lines, PR 2700, zero introduced signatures | [Baseline comparison](evidence/december-implementation/typecheck-baseline-comparison.json) | Existing duplicate subtree and unrelated typing errors remain |
| Whitespace | PASS; git diff --check | Local command | — |

## Resource maintenance

Edit `content/blogs-dec/*.md`, `content/blogs-dec/resources.json`, and `src/data/december-blog-manifest.json`. In a Python virtual environment, install `scripts/requirements-december-resources.txt`, then run `python scripts/generate-december-blog-resources.py` and `python scripts/validate-december-blog-resources.py`. Inspect the generated contact sheets before accepting resource edits. Covers support macOS Arial, Linux DejaVu Sans, and Pillow's fallback font. No Python package is required by the website runtime.

With a local production server, run `E2E_BASE_URL=http://127.0.0.1:3027 node scripts/validate-december-blog-browser.cjs` and `E2E_BASE_URL=http://127.0.0.1:3027 node scripts/validate-december-blog-conversion.cjs`. Both reject non-local targets; the conversion uses synthetic data and intercepted POSTs. Evidence stays inside the repository.

The [article inventory](december-implementation-report-2026-12-11.md) links all 24 guides and resources. Analytics are verified in the browser data layer. GTM/GA4 publication, live fulfillment, revenue attribution, external backlink placement, deployment, and measured ranking/conversion gains are outside this PR.
