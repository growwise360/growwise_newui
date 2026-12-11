# GrowWise blog plan: CRO and Hormozi-inspired review

> Update: The 24-article implementation is now complete locally. See the [implementation and validation report](december-implementation-report-2026-12-11.md) for current status. The findings below preserve the earlier planning/review/test stage.

Review date: December 11, 2026, Pacific Time.

Reviewed: the 24 briefs in `blogs-dec-2026-plan.md`, the supplied essay-writing sample, and the current local assessment-page source. This is a qualitative editorial and funnel review. The 24 proposed articles are not published pages. No conversion baseline, user test, experiment, or production funnel completion was available for this review.

## Verdict

The plan has useful teaching assets and reasonably distinct search intents. Its biggest conversion weakness is the explanation connecting a reader's task to appropriate personal help. Several briefs specify a generic assessment link without showing why that action fits the problem the reader just encountered.

The main improvement is to make the value of each next step explicit. A student should receive the promised exercise or example immediately. A parent considering help should see the observed difficulty, the relevant assessment or program, and what submitting a request actually does.

Use Hormozi's principles to improve offer clarity and reduce uncertainty. Adding stronger language alone cannot establish service quality or create a guarantee. The recommendations below adapt his framework; they are not statements from Hormozi or predictions of conversion lift.

## What is already working

- Each topic addresses a recognizable task. Titles generally match search intent.
- Worked examples, answer explanations, and reusable sheets can demonstrate how GrowWise approaches teaching.
- Free-resource access is direct. Keep the article-to-download path without registration, enrollment, or a student profile.
- The plan separates current official policy from future possibilities and avoids invented scores, testimonials, and placement cutoffs.
- The ACT articles do not advertise an unoffered ACT course.

## Priority findings

### 1. Define the conversion by reader intent

**Observation:** Many instructional posts are written for students, while the destination form requires parent name, email, phone, grade, and subject. That is a significant change in task and audience. The existing plan acknowledges students and parents but does not consistently specify the handoff.

**Recommendation:** Give instructional posts one immediate learning action, then a clearly identified parent section for optional help. Give service-decision posts a prominent assessment request after enough information to understand the offer. Give policy posts a decision tool and official sources.

| Article intent | Immediate primary action | Appropriate later action |
| --- | --- | --- |
| Student how-to | Try the example, use the outline, or download the checklist | Parent considers relevant support if the pattern persists |
| Practice check | Attempt questions and review the worked answers | Parent requests help with an observed skill difficulty |
| Parent choosing support | Compare the fit of available support | Request the relevant assessment |
| Course or test-policy question | Use the comparison/decision checklist | Visit the appropriate program only when the decision supports it |

Resource use and parent inquiries are different outcomes. Do not treat worksheet downloads as leads or make a student enter parent contact details to receive the promised answer key.

### 2. Add the missing explanation before the service CTA

**Observation:** “Request an English assessment” names an action but does not explain how it relates to thesis formation, comprehension, or revision.

**Recommendation:** Add a short conditional paragraph after a useful example or completed exercise:

> If your teen can explain an idea aloud but repeatedly gets stuck organizing it on the page, an English assessment can help identify which reading or writing skills need attention.

Button: **Request an English assessment**.

Keep the condition narrow and observable. Do not imply that one missed question establishes a deficit or a need for tutoring. For students who can complete the task independently, the next practice resource remains useful.

### 3. Make the assessment offer understandable

**Local source evidence:** `BookAssessmentPageClient.tsx` currently advertises a free 30-minute Math/English assessment and a separate 60-minute $49 full diagnostic. The request is followed by staff confirmation. The source also advertises a brief written next-step plan for the free assessment, a second-session guarantee, and a 24-hour promise. Source text establishes what the page says; this review does not verify fulfillment or owner approval of those promises.

**Recommendation:** For English and Math posts, state the applicable subject, intended grades, duration, price, and confirmation process near the request button. Carry the promised written deliverable into blog copy only after confirming it is consistently delivered. Keep the paid diagnostic distinct.

Do not strengthen “can help identify areas to work on” into “we will find the exact cause.” Do not add an outcome guarantee because the framework includes risk reversal. Clear process, visible examples, and a genuinely free first step can reduce uncertainty without a new guarantee.

**SAT-specific issue:** The intake accepts `SAT/PSAT`, but its default assessment selection is the free assessment and its visible eligibility copy says Math/English. A SAT subject option alone does not verify the scope of a free SAT assessment. Use “Explore SAT/PSAT support” until the SAT request offer and destination wording agree. Do not promise a free SAT score analysis or written SAT plan without an operationally confirmed offer.

### 4. Demonstrate subject expertise beside the relevant invitation

**Observation:** The plan has source citations and practice answers, but proof near the service invitation is not specified per article.

**Recommendation:** Show the actual method: an annotated paragraph, an explanation of a misconception, or an example of how feedback leads to a new independent attempt. Add the real writer/reviewer and relevant credentials only when that person performs the work. Use testimonials only when verified and relevant to the subject and age group; a generic confidence quote is not evidence of a particular essay or SAT result.

The original practice materials are a promising differentiator. Delivering them accurately is the proof. A fabricated score increase or decorative badge would weaken that argument.

### 5. Move first value earlier and control page-level competition

**Observation:** Several briefs could produce long articles with many related links, exercises, and service CTAs. The original shared structure also places the service invitation only at the end.

**Recommendation:** Put a usable example, practice link, or checklist near the beginning. Place a contextual parent invitation after a demonstrated teaching result where relevant, and a concise version at the close. Use the same service action in both places. Keep unrelated program promotions out of the article body.

For a student practice page, the download/exercise is the dominant early action. For article 9's parent decision page, the assessment request can become the dominant action once the fit is clear. There is no universal rule that every blog needs a service button in its hero.

On mobile, check the actual article at 390px, readable worksheet previews, table overflow, access to answers, and interference from chat/cookie/sticky controls. These are review requirements, not completed browser checks.

### 6. Carry relevant context into the request

**Local source evidence:** The form accepts allowed `subject` and `grade` query values. It also reads `goal`, placing its text in the editable concern field. It does not establish a course-specific assessment promise merely because a course name is passed.

**Recommendation:** Prefill the supported subject and, when helpful, a neutral topic such as “High-school essay writing.” Prefill grade only when the reader actually selected it. Do not silently assign Grade 9 to everyone arriving from a high-school article. Keep topic context editable and preserve original acquisition attribution separately from the article navigation source.

English route: `/book-assessment?subject=English`.

Math route: `/book-assessment?subject=Math`.

SAT program route: `/courses/sat-prep`; use the existing SAT/PSAT request route only after confirming that the offer matches its intake presentation.

This review does not change those routes or submit any requests.

### 7. Change the production sequence to test the path with a small collection

**Recommendation:** Start with five articles: **9, 1, 10, 15, and 20**. Article 9 expresses the parent support decision; 1 and 10 demonstrate useful English teaching; 15 and 20 create a practical Math and SAT entry point. Add the supporting thesis/evidence/analysis articles as that English sequence expands.

This is a production recommendation based on intent and service relevance, not keyword-volume evidence. Article 9 may attract fewer readers than a broad practice query while still attracting a more relevant parent audience; actual data must establish that.

Build each initial article and its promised resource fully. Avoid creating 24 partially finished downloads and then trying to repair the conversion path across all of them. Keep later links inactive until those articles exist. Retain ACT information as a later trust-building collection unless serving those queries becomes a specific business objective.

## Hormozi value-equation review

The [Acquisition.com value-equation lesson](https://www.acquisition.com/training/offers4) describes four drivers of perceived value. Its [offer-creation lesson](https://www.acquisition.com/training/offers5) connects buyer obstacles to concrete solutions. Applied here:

| Driver | Present in the plan | Revision |
| --- | --- | --- |
| Desired outcome | Mostly a content deliverable: paragraph, worksheet, or plan | Connect that deliverable to a meaningful capability: explain evidence, select focused review, or organize a realistic practice week. Keep the long-term aim of independent work clear. |
| Confidence in achieving it | Model answers and authoritative sources are planned | Show the teaching method and a new independent attempt. Distinguish skill checks from diagnoses and unofficial practice from official exams. |
| Time to first value | Immediate materials are planned, but placement varies | Put the first example or action near the top; let the reader start before reading the whole guide. Time to first useful action is not the same as time to mastery. |
| Effort and inconvenience | Templates and small steps reduce planning work | Make printing, choosing the right exercise, reviewing answers, and contacting the right service straightforward. Preserve the student's thinking and practice. |

Strongest offer pattern: **one specific problem → one demonstrated method → one reusable tool → one suitable next step**.

The free resource should solve a bounded problem completely. Personal support addresses persistent difficulty, feedback, and transfer to new work. Do not deliberately leave the article incomplete to force an inquiry.

## Individual review of all 24 blogs

The “service transition” wording below is proposed editorial copy, not a diagnosis or a verified assessment outcome. Download buttons refer to planned assets that must exist before publication.

| # | Blog | Conversion issue to address | Recommended action and service transition |
| --- | --- | --- | --- |
| 1 | Essay writing | First-draft promise currently exceeds the supplied one-paragraph example | Early: **Use the essay planning sheet**. Deliver a full short model and revision. Parent transition: repeated difficulty moving from ideas to paragraphs → **Request an English assessment**. |
| 2 | Thesis statements | A single weak thesis does not imply a tutoring need | Early: **Try three thesis revisions**. Show why each revision works. Parent transition only for repeated difficulty making a supportable claim across assignments. |
| 3 | Reading practice | Students mainly want questions and a usable key | Early: **Start the passage and questions**; keep answers accessible. Parent transition: repeated difficulty explaining passage evidence → English support. Do not interpret a total score diagnostically. |
| 4 | Ninth-grade English | An informational overview can end without a clear family action | Early: **Use the Grade 9 transition checklist**. Explain which observations to discuss with the school teacher and when an English assessment may help. |
| 5 | Textual evidence | Citation formatting can obscure the deeper interpretation problem | Early: **Use the evidence-and-explanation checklist**. Show the complete quote-to-analysis example. Transition to personal support for persistent difficulty explaining what evidence proves. |
| 6 | Literary analysis | Summary/analysis distinction needs a visible result | Early: **Compare the annotated paragraphs**. Have the reader rewrite a new sentence. Parent transition: repeated retelling despite understanding the plot → English assessment. |
| 7 | Argumentative essay | Readers may only want a reusable outline | Early: **Download the argumentative essay outline**. Include a fair counterclaim and response. Offer support when reasoning remains unsupported across a new task. |
| 8 | Essay prompts | Twelve choices may make starting harder | Add skill-first navigation: thesis, evidence, counterclaim, revision. Early: **Choose a writing skill to practice**. Use the completed example to suggest the next practice resource; keep service copy modest. |
| 9 | English vs. writing tutor | Closest topic to a service decision, but the original CTA treatment is too soft | Show specific high-school work patterns, support fit, process, and verified teacher expertise. Main service action: **Request a high-school English assessment**. Explain the request/confirmation process beside it. |
| 10 | Revision checklist | Downloading a checklist alone does not demonstrate useful revision | Early: **Download the revision checklist**. Show the change and its effect on meaning. Transition: repeated difficulty spotting unsupported claims or paragraph-purpose problems → English assessment. |
| 11 | IM1 practice | “Practice test” can be mistaken for placement or a whole-course exam | Early: **Download the 12-question IM1 practice check**. Give worked answers and skill-specific review steps. Parent transition for a repeated observed difficulty → Math assessment, with no invented cutoff. |
| 12 | IM2 practice | A course-specific request could imply a dedicated GrowWise IM2 offer | Early: **Download IM2 questions and worked answers**. Use general high-school Math support unless an IM2 service is confirmed. Keep the topic context without promising an IM2 course. |
| 13 | IM2 topics/honors | General course content and honors placement are different decisions | Early: **Use the IM2 preparation checklist**. Route placement/equivalency questions to the school; offer Math assessment for identifiable prerequisite practice needs. |
| 14 | IM3 vs. Algebra 2 | Families may be seeking credit equivalency that GrowWise cannot decide | Early: **Compare the course topics** and use counselor questions. Keep any Math-support invitation conditional on learning needs; never imply it resolves school credit. |
| 15 | Algebra 2 help | The initial promise can sound like a comprehensive diagnosis | Early: **Try the three Algebra 2 skill checks**. Name the limited coverage. Parent transition: difficulty explaining steps after reviewing examples → Math assessment. Prioritize this as an initial Math entry point. |
| 16 | Precalculus readiness | A short test can create false reassurance or unnecessary anxiety | Early: **Download the readiness practice and worked answers**. Give a review list based on sampled skills. Offer Math support for repeated prerequisite difficulties; keep placement with the school. |
| 17 | AP Precalculus | Exam information and personal coaching can become blurred | Early: **Use the exam-unit practice map**. Show an original response with reasoning. Offer high-school Math support only for confirmed available services; do not invent an AP-specific score guarantee. |
| 18 | SAT vs. ACT | A sales-driven comparison would undermine trust | Early: **Use the SAT/ACT decision worksheet**. Keep both branches useful. SAT branch → **Explore SAT/PSAT support**; ACT branch → official ACT preparation. |
| 19 | Junior-year SAT timing | Readers need a workable date decision more than another broad prep pitch | Early: **Build your junior-year testing timeline**. After timing is clear, offer the study-plan article or SAT/PSAT program information according to need. |
| 20 | SAT study plan | A four-week label may be read as a readiness promise | Early: **Download the four-week practice planner**. Include the longer-plan option and correction process. Parent transition: difficulty choosing priorities or sustaining useful review → **Explore SAT/PSAT support**. |
| 21 | SAT Reading/Writing | “Find your mistakes” is weak unless the reader can identify a pattern | Early: **Try the questions and use the error log**. Explain every option. Use repeated error patterns to discuss practice/coaching; no score prediction from the mini-set. |
| 22 | SAT Desmos | A narrow calculator answer may not justify an assessment request | Answer immediately, show two examples, then **Try the calculator decision checklist**. Link to the study plan or Math explanations; keep SAT support secondary. |
| 23 | ACT Science | A GrowWise service CTA would not match the current offer | Early: **Use the science-section decision checklist**. Main next step: official ACT details and target-college policies. Retain as an informational trust resource. |
| 24 | Starting ACT prep | “ACT prep course” intent could imply a GrowWise course | Position clearly as free self-study guidance. Early: **Use the weekly ACT practice planner**. Main next step: official ACT practice. No GrowWise ACT enrollment or SAT assessment diversion. |

## Revised copy examples

These are draft alternatives. Preserve clear search titles; use the benefit sentence as a subtitle or opening when it fits.

### English instructional article

**Search title:** High School Essay Writing: From Assignment to First Draft

**Subtitle option A:** Turn one prompt into a working thesis, a useful outline, and a paragraph that explains its evidence.

**Subtitle option B:** Follow one worked example from the assignment to a first draft and a revision you can explain.

**Opening:** You have read the passage and found a useful quote. Now decide what that quote helps you prove. Start with a question, write an answer you can support, and build one paragraph around it.

**Resource button alternatives:** “Use the essay planning sheet” / “Download the essay outline.” Choose the label that accurately describes the asset.

**Parent invitation:** If your teen can explain an idea aloud but repeatedly gets stuck organizing it on the page, an English assessment can help identify skills that need attention.

**Service button alternatives:** “Request an English assessment” / “Request a free 30-minute English assessment,” with the free duration used only when it matches the actual current offer.

**Process line:** For parents of students in Grades 9–12. Submit a request; the team will contact you to confirm a time. Add the current delivery mode and any confirmed written deliverable.

### Algebra 2 instructional article

**Search title:** Algebra 2 Help: Use Three Skill Checks to Choose Your Review

**Subtitle option A:** Try functions, factoring, and graph questions, then use worked answers to choose what to practice next.

**Subtitle option B:** Find the first step you cannot explain and give your next practice session a clear purpose.

**Resource button alternatives:** “Try the three skill checks” / “Get the questions and worked answers.”

**Parent invitation:** If the same step remains unclear after reviewing the explanation and trying a new example, consider asking the teacher or requesting a Math assessment.

**Service button:** “Request a math assessment.” Do not claim the short practice set establishes the cause of a difficulty.

### SAT study-plan article

**Search title:** SAT Study Plan PDF: Turn One Bluebook Test Into Four Weeks of Practice

**Subtitle option A:** Use your practice results to choose this week's skills, review mistakes, and check progress with new questions.

**Subtitle option B:** A reusable planner for targeted practice, corrections, and your next practice-test review.

**Resource button alternatives:** “Download the four-week planner” / “Build my SAT practice plan.” Use the second only if the interaction actually helps build a plan; a static PDF alone is better labeled as a download.

**Parent invitation:** If your student needs help deciding which skills to prioritize and how to review errors, explore GrowWise's SAT/PSAT preparation.

**Service button:** “Explore SAT/PSAT support.” A more specific guidance-request button requires matching assessment-page copy and a confirmed offer.

## Immediate editorial changes

1. Add an explicit primary reader, immediate action, parent decision, and service-transition sentence to each production brief, using the table above.
2. Replace generic final CTAs with topic-matched invitations. Give high-intent parent articles an understandable assessment offer.
3. Put the first useful artifact or example near the top. Keep download and answer access direct.
4. Explain duration, price, next step, and scope for the relevant assessment. Verify promises that go beyond what this review can establish.
5. Make real teaching evidence visible near service decisions and describe the current program accurately.
6. Use the smaller proposed first batch to validate the complete path, including mobile reading, download access, and a staging-only parent request.

These are recommendations. No article, CTA, form, analytics, or production website was changed by this review.

## Experiments after usable pages and baseline tracking exist

Do not assume a lift or run every test at once. If traffic is too low for a meaningful controlled comparison, use observed usability sessions and inquiry feedback first. Set sample requirements and decision rules before interpreting a test.

| Hypothesis | Control and variant | Primary outcome | Guardrail |
| --- | --- | --- | --- |
| Explaining topic fit improves useful inquiries | Generic assessment invitation versus a specific observed-problem paragraph plus the same button | Relevant parent requests per eligible article visitor | No unsupported service promise; resource access remains direct |
| An example makes the free resource easier to understand | Resource link alone versus a small readable preview and the same link | Successful resource access/use where observable | No extra signup or misleading download label |
| A relevant inline invitation catches readers ready for help | Closing service invitation only versus one after a worked example plus the close | Relevant requests, not button clicks alone | Teaching remains easy to read; no overlays interrupt the task |
| Clear process reduces uncertainty after a parent decides to ask | Button alone versus duration/scope/confirmation copy beside the same button | Valid request completion and lead suitability | Do not hide required information or invent faster fulfillment |

## Measurement and release checks

Keep resource engagement separate from business outcomes. Measure article visits, relevant resource actions, service-CTA clicks, valid parent requests, scheduled assessments, attended assessments, and enrollments where the existing systems can establish them. Segment by article and subject without adding contact details to event data.

**Confirmed local measurement issue to inspect before ROI claims:** the assessment submit event currently passes a fixed `value: 49` even though the default offer is free. This source observation does not establish how downstream reports interpret the field. Do not treat that value as collected revenue or use it to claim blog revenue; reconcile event semantics with actual payments and CRM outcomes.

At release, check title-to-content match, working asset links, readable mobile layouts, appropriate subject context, no invented grade selection, clear request confirmation, and the actual downstream staging flow. This review did not perform those checks and does not claim conversion improvement.

## Evidence reviewed

- `docs/editorial/blogs-dec-2026-plan.md`: all 24 briefs, shared article structure, publication batches, and measurement proposal.
- User-pasted essay-writing draft: the Maya passage, model paragraph, and current closing invitation.
- `growwise_newui/src/app/[locale]/book-assessment/BookAssessmentPageClient.tsx`: current local request labels, subject/grade/topic mapping, validation, assessment options, promises, and submit-event value. Local code can change and is not evidence of deployed behavior or operational fulfillment.
- [Acquisition.com value equation](https://www.acquisition.com/training/offers4) and [offer creation](https://www.acquisition.com/training/offers5): the underlying offer principles, adapted here to educational content.
