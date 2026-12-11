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

The article inventory below links directly to the committed sources and printable resources. Analytics are verified in the browser data layer. GTM/GA4 publication, live fulfillment, revenue attribution, external backlink placement, deployment, and measured ranking/conversion gains are outside this PR.

## Article content and rendering

The 24 Markdown files under `content/blogs-dec/` are the full editable articles. The resource generator bundles them into `src/data/december-blog-bodies.json`. `src/data/december-blog-posts.tsx` connects those bodies to metadata, and `src/app/[locale]/growwise-blogs/[slug]/page.tsx` renders the website pages. No planning document is used as website content.

## Article inventory

| # | Article source | Student PDF | Worked key |
| --- | --- | --- | --- |
| 1 | [High School Essay Writing: From Assignment to First Draft](../../content/blogs-dec/high-school-essay-writing-format.md) | [PDF](../../public/downloads/blogs-dec/high-school-essay-writing-format.pdf) | — |
| 2 | [How to Write a Thesis Statement: Weak and Strong Examples](../../content/blogs-dec/how-to-write-thesis-statement-examples.md) | [PDF](../../public/downloads/blogs-dec/how-to-write-thesis-statement-examples.pdf) | [Key](../../public/downloads/blogs-dec/how-to-write-thesis-statement-examples-answer-key.pdf) |
| 3 | [High School Reading Comprehension Practice: Passage and Answers](../../content/blogs-dec/high-school-reading-comprehension-practice.md) | [PDF](../../public/downloads/blogs-dec/high-school-reading-comprehension-practice.pdf) | [Key](../../public/downloads/blogs-dec/high-school-reading-comprehension-practice-answer-key.pdf) |
| 4 | [9th Grade English: Reading and Writing Expectations for Families](../../content/blogs-dec/9th-grade-english-curriculum.md) | [PDF](../../public/downloads/blogs-dec/9th-grade-english-curriculum.pdf) | — |
| 5 | [How to Cite Textual Evidence in MLA Format—and Explain It](../../content/blogs-dec/how-to-cite-textual-evidence-mla.md) | [PDF](../../public/downloads/blogs-dec/how-to-cite-textual-evidence-mla.pdf) | [Key](../../public/downloads/blogs-dec/how-to-cite-textual-evidence-mla-answer-key.pdf) |
| 6 | [How to Write a Literary Analysis Essay Without Retelling the Plot](../../content/blogs-dec/how-to-write-literary-analysis-essay.md) | [PDF](../../public/downloads/blogs-dec/how-to-write-literary-analysis-essay.pdf) | [Key](../../public/downloads/blogs-dec/how-to-write-literary-analysis-essay-answer-key.pdf) |
| 7 | [Argumentative Essay Outline: Claim, Evidence, and Counterclaim](../../content/blogs-dec/argumentative-essay-outline.md) | [PDF](../../public/downloads/blogs-dec/argumentative-essay-outline.pdf) | — |
| 8 | [High School Essay Writing Prompts Organized by Skill](../../content/blogs-dec/high-school-essay-writing-prompts.md) | [PDF](../../public/downloads/blogs-dec/high-school-essay-writing-prompts.pdf) | — |
| 9 | [High School English Tutor or Writing Tutor: Which Help Fits?](../../content/blogs-dec/high-school-english-tutor-vs-writing-tutor.md) | [PDF](../../public/downloads/blogs-dec/high-school-english-tutor-vs-writing-tutor.pdf) | — |
| 10 | [High School Essay Revision Checklist: Strengthen the Argument First](../../content/blogs-dec/high-school-essay-revision-checklist.md) | [PDF](../../public/downloads/blogs-dec/high-school-essay-revision-checklist.pdf) | — |
| 11 | [Integrated Math 1 Practice Test PDF: 12 Questions and Worked Answers](../../content/blogs-dec/integrated-math-1-practice-test-pdf.md) | [PDF](../../public/downloads/blogs-dec/integrated-math-1-practice-test-pdf.pdf) | [Key](../../public/downloads/blogs-dec/integrated-math-1-practice-test-pdf-answer-key.pdf) |
| 12 | [Integrated Math 2 Practice Test PDF: 12 Questions to Guide Review](../../content/blogs-dec/integrated-math-2-practice-test-pdf.md) | [PDF](../../public/downloads/blogs-dec/integrated-math-2-practice-test-pdf.pdf) | [Key](../../public/downloads/blogs-dec/integrated-math-2-practice-test-pdf-answer-key.pdf) |
| 13 | [Integrated Math 2 Topics, Honors Differences, and What to Review](../../content/blogs-dec/integrated-math-2-topics-honors.md) | [PDF](../../public/downloads/blogs-dec/integrated-math-2-topics-honors.pdf) | — |
| 14 | [Integrated Math 3 vs. Algebra 2: Topic Overlap and Differences](../../content/blogs-dec/integrated-math-3-vs-algebra-2.md) | [PDF](../../public/downloads/blogs-dec/integrated-math-3-vs-algebra-2.pdf) | — |
| 15 | [Algebra 2 Help: Use Three Skill Checks to Choose Your Review](../../content/blogs-dec/algebra-2-help.md) | [PDF](../../public/downloads/blogs-dec/algebra-2-help.pdf) | [Key](../../public/downloads/blogs-dec/algebra-2-help-answer-key.pdf) |
| 16 | [Precalculus Readiness Test: Functions, Algebra, and Trig Foundations](../../content/blogs-dec/precalculus-readiness-test.md) | [PDF](../../public/downloads/blogs-dec/precalculus-readiness-test.pdf) | [Key](../../public/downloads/blogs-dec/precalculus-readiness-test-answer-key.pdf) |
| 17 | [AP Precalculus Units: Exam Coverage and Original FRQ Practice](../../content/blogs-dec/ap-precalculus-units-frq-practice.md) | [PDF](../../public/downloads/blogs-dec/ap-precalculus-units-frq-practice.pdf) | [Key](../../public/downloads/blogs-dec/ap-precalculus-units-frq-practice-answer-key.pdf) |
| 18 | [SAT vs. ACT: Choose Using Official Practice and Your College List](../../content/blogs-dec/sat-vs-act-which-one-to-take.md) | [PDF](../../public/downloads/blogs-dec/sat-vs-act-which-one-to-take.pdf) | — |
| 19 | [When Should You Take the SAT Junior Year? Build a Testing Timeline](../../content/blogs-dec/when-to-take-sat-junior-year.md) | [PDF](../../public/downloads/blogs-dec/when-to-take-sat-junior-year.pdf) | — |
| 20 | [SAT Study Plan PDF: Turn One Bluebook Test Into Four Weeks of Practice](../../content/blogs-dec/sat-study-plan-pdf.md) | [PDF](../../public/downloads/blogs-dec/sat-study-plan-pdf.pdf) | — |
| 21 | [SAT Reading and Writing Practice: Find Your Recurring Mistakes](../../content/blogs-dec/sat-reading-writing-practice.md) | [PDF](../../public/downloads/blogs-dec/sat-reading-writing-practice.pdf) | [Key](../../public/downloads/blogs-dec/sat-reading-writing-practice-answer-key.pdf) |
| 22 | [Can You Use Desmos on the SAT? Two Examples and a Decision Check](../../content/blogs-dec/can-you-use-desmos-on-sat.md) | [PDF](../../public/downloads/blogs-dec/can-you-use-desmos-on-sat.pdf) | [Key](../../public/downloads/blogs-dec/can-you-use-desmos-on-sat-answer-key.pdf) |
| 23 | [Is ACT Science Optional? Check Your Program and College Policies](../../content/blogs-dec/is-act-science-optional.md) | [PDF](../../public/downloads/blogs-dec/is-act-science-optional.pdf) | — |
| 24 | [How to Start ACT Prep: A Diagnostic, Weekly Plan, and Retest](../../content/blogs-dec/how-to-start-act-prep.md) | [PDF](../../public/downloads/blogs-dec/how-to-start-act-prep.pdf) | — |
