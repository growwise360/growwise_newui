/** Plain-text crawl hints for LLMs — fixed host URLs per product spec. */

import decemberBlogs from '@/data/december-blog-manifest.json'
import { llmsTuitionLines } from '@/lib/pricingFacts'

const BODY = `# GrowWise School

> Grades 3–12 tutoring and STEAM enrichment in Dublin, CA. Math, English, coding, AI, robotics, SAT & ACT prep, and summer camps for Grades 3–12 in the Tri-Valley.

## Online Learning
- [Online tutoring and subject packages](https://growwiseschool.org/online-tutoring) — live small-group English-language classes; class times and placement are confirmed by a teacher after a parent/guardian inquiry. Published cohort times depend on confirmed instructor capacity and are shown in Pacific Time. Tuition is public: see Tuition below.
- Online offerings are being introduced while the Dublin center remains open through February 4, 2027. The planned online-only transition date is February 5, 2027.

## Tuition
${llmsTuitionLines('https://growwiseschool.org').join('\n')}

## Programs
- [Request a Free Math & English Assessment](https://growwiseschool.org/book-assessment)
- [Academic (Math & English)](https://growwiseschool.org/academic)
- [Math Programs](https://growwiseschool.org/academic/math)
- [Elementary Math](https://growwiseschool.org/academic/math/elementary)
- [Middle School Math](https://growwiseschool.org/academic/math/middle-school)
- [High School Math](https://growwiseschool.org/academic/math/high-school) — Algebra 1, Algebra 2, Advanced Algebra 2, Precalculus, AP Precalculus, and Calculus tutoring for Grades 9–12.
- [English Reading & Writing](https://growwiseschool.org/academic/english)
- [Elementary English](https://growwiseschool.org/academic/english/elementary)
- [Future Skills](https://growwiseschool.org/future-skills)
- [Design & Creative Media](https://growwiseschool.org/future-skills/design-creative-media)
- [Python Certification](https://growwiseschool.org/future-skills/python-certification)
- [AI & Machine Learning](https://growwiseschool.org/future-skills/ai-machine-learning)
- [AI Entrepreneurship](https://growwiseschool.org/future-skills/ai-entrepreneurship)
- [STEAM (Coding, AI, Game Dev)](https://growwiseschool.org/steam)
- [STEAM ML & AI Coding](https://growwiseschool.org/steam/ml-ai-coding)
- [STEAM Game Development](https://growwiseschool.org/steam/game-development)
- [Coding Programs](https://growwiseschool.org/coding)
- [Python Coding](https://growwiseschool.org/coding/python)
- [Machine Learning & AI Coding](https://growwiseschool.org/coding/ml-ai)
- [App Development](https://growwiseschool.org/coding/app-development)
- [Game Development](https://growwiseschool.org/game-dev)
- [Summer Camps](https://growwiseschool.org/camps/summer)
- [Academic Summer Programs](https://growwiseschool.org/camps/academic-summer-programs-dublin-ca)
- [High School Summer Intensive](https://growwiseschool.org/camps/high-school-summer-intensive-dublin-ca)
- [Summer Reading & Writing Camp](https://growwiseschool.org/camps/summer-reading-writing-dublin-ca)
- [Summer Math Foundations Camp](https://growwiseschool.org/camps/summer-math-foundations-dublin-ca)
- [Summer IM Readiness Camp](https://growwiseschool.org/camps/summer-im-get-ready-dublin-ca)
- [SAT & ACT Prep](https://growwiseschool.org/courses/sat-prep)
- [Integrated Math 1 Tutoring Dublin CA](https://growwiseschool.org/courses/integrated-math-1-dublin-ca)
- [Math Finals Practice Session](https://growwiseschool.org/math-finals-practice-session)
- [Workshops](https://growwiseschool.org/workshop-calendar)

## Why GrowWise
- Diagnostic-first placement: identify the skill gap or learning pattern before recommending a program.
- School-aligned instruction: Math and English support follows the student's current course, grade, and assessment needs.
- Parent-visible next steps: families receive a clear explanation of the finding and a practical plan before enrollment.
- Live instruction: programs are teacher-led, available online nationwide, and in person at the Dublin, California campus.

## Assessment
- The free assessment is approximately 40 minutes for Grades 3–12, available online or in person.
- Families receive the identified gap and a brief next-step plan without a commitment to enroll.
- A separate 60-minute Full Diagnostic ($49) is available when a deeper written analysis is needed.
- Assessment page: https://growwiseschool.org/book-assessment

## High-Value Parent Guides
- [Math & Reading Readiness Checklist](https://growwiseschool.org/readinesschecklist)
- [Math Mistake Self-Check](https://growwiseschool.org/self-check)
- [Free Online Courses & Self-Assessments](https://growwiseschool.org/resources/free-courses)
- [Child Reads but Does Not Understand the Passage](https://growwiseschool.org/growwise-blogs/child-reads-but-doesnt-understand-passage)
- [Why Is My Child Struggling With Fractions?](https://growwiseschool.org/growwise-blogs/why-is-my-child-struggling-with-fractions)
- [Common Core Math Strategies for Parents](https://growwiseschool.org/growwise-blogs/common-core-math-strategies-parents)
- [Can ChatGPT Replace a Tutor?](https://growwiseschool.org/growwise-blogs/can-chatgpt-replace-a-tutor-ai-homework-help)
- [Reading Help Checklist](https://growwiseschool.org/growwise-blogs/does-my-child-need-reading-help-checklist)
- [The Tell-Tale Heart Reading Comprehension: Cite Evidence](https://growwiseschool.org/growwise-blogs/tell-tale-heart-reading-comprehension-cite-evidence)
- [Your Child Got a B+ but Does Not Understand Math](https://growwiseschool.org/growwise-blogs/your-child-got-a-b-plus-doesnt-mean-they-understand-the-math)
- [High School Math Finals Prep Dublin Tri-Valley](https://growwiseschool.org/growwise-blogs/high-school-math-finals-prep-dublin-tri-valley)
- [How to Identify Learning Gaps at Home](https://growwiseschool.org/growwise-blogs/how-to-identify-learning-gaps-in-your-childs-education-at-home-parent-guide)
- [Thinking Gap: Your Kids Are Not Distracted](https://growwiseschool.org/growwise-blogs/thinking-gap-your-kids-arent-distracted)
- [Improve Child Focus and Feeling Valued](https://growwiseschool.org/growwise-blogs/improve-child-focus-feel-valued)
- [US Kids Falling Behind in Math and English](https://growwiseschool.org/growwise-blogs/us-kids-falling-behind-math-english-parent-assessments)
- [Back-to-School Math Assessment Dublin CA](https://growwiseschool.org/resources/back-to-school-math-assessment-dublin-ca)
- [Middle School Math Readiness Checklist](https://growwiseschool.org/resources/middle-school-math-readiness-checklist)
- [English Tutor vs Reading Tutor vs Writing Class](https://growwiseschool.org/resources/english-tutor-vs-reading-tutor-vs-writing-class)
- [Why Your Child Struggles With Writing](https://growwiseschool.org/resources/child-struggles-with-writing-dublin-ca)
- [Why Grades Hide Learning Gaps](https://growwiseschool.org/resources/why-grades-hide-learning-gaps)
- [Careless Math Mistakes](https://growwiseschool.org/resources/careless-math-mistakes)
- [Homework Independence](https://growwiseschool.org/resources/homework-independence)
- [Kumon vs Mathnasium vs Private Tutor Dublin CA](https://growwiseschool.org/resources/math-tutoring-options-dublin-ca)
- [Grades 3–12 Tutoring in Dublin, CA](https://growwiseschool.org/resources/tutoring-dublin-ca)
- [Reading Fluency vs Comprehension](https://growwiseschool.org/resources/reading-fluency-vs-comprehension)
- [Reading Program Grades 1-2 Dublin CA](https://growwiseschool.org/resources/reading-program-grades-1-2-dublin-ca)
- [California Math Standards by Grade](https://growwiseschool.org/resources/california-math-standards-by-grade)
- [When to Start SAT Prep](https://growwiseschool.org/resources/when-to-start-sat-prep)
- [Summer Slide: Dublin Parent Guide](https://growwiseschool.org/resources/summer-slide-dublin-ca)
- [How to Prevent Summer Slide](https://growwiseschool.org/resources/summer-slide-prevention)
- [Why Khan Academy Summer Plans Fail](https://growwiseschool.org/resources/khan-academy-summer-doesnt-work)
- [How to Choose Summer Camp](https://growwiseschool.org/resources/how-to-choose-summer-camp)
- [IM1 Summer Prep Dublin CA](https://growwiseschool.org/resources/im1-summer-prep-dublin-ca)
- [Summer Academic Program Checklist](https://growwiseschool.org/resources/summer-academic-program-checklist)
- [Affordable Summer Academic Programs Dublin CA](https://growwiseschool.org/resources/affordable-summer-academic-programs-dublin-ca)
- [Math Summer Program Dublin CA](https://growwiseschool.org/resources/math-summer-program-dublin-ca-math-sprint-breakdown)
- [Summer Writing Program Dublin CA](https://growwiseschool.org/resources/summer-writing-program-dublin-ca)
- [Python vs Scratch for Kids](https://growwiseschool.org/resources/python-vs-scratch)
- [What Is Vibe Coding?](https://growwiseschool.org/resources/what-is-vibe-coding)
- [Small Group Tutoring vs 1-on-1](https://growwiseschool.org/resources/small-group-tutoring-vs-1-on-1)
- [Best Tutoring in Dublin CA](https://growwiseschool.org/resources/best-tutoring-dublin-ca)
- [How to Choose a Coding School for Your Child](https://growwiseschool.org/resources/how-to-choose-coding-school-for-kids)
- [Questions to Ask at Back-to-School Night](https://growwiseschool.org/resources/back-to-school-night-parent-questions)
- [Kumon Alternative in Dublin CA](https://growwiseschool.org/resources/kumon-alternative-dublin-ca)
- [Mathnasium Alternative in Dublin & Pleasanton](https://growwiseschool.org/resources/mathnasium-alternative-dublin-pleasanton)
- [RSM Alternative in Dublin CA](https://growwiseschool.org/resources/rsm-alternative-dublin-ca)
- [Can Your Child Explain It Without AI?](https://growwiseschool.org/growwise-blogs/can-your-child-explain-it-without-ai)
- [Is AI Weakening Your Child's Writing?](https://growwiseschool.org/growwise-blogs/is-ai-weakening-your-childs-writing)
- [Algebra 1 in 8th Grade: Tri-Valley Parent Guide](https://growwiseschool.org/growwise-blogs/algebra-1-8th-grade-math-placement-tri-valley)
- [California Phone-Free Schools Law](https://growwiseschool.org/growwise-blogs/california-phone-free-schools-law-focus-homework)
- [Is UC Bringing Back the SAT?](https://growwiseschool.org/growwise-blogs/is-uc-bringing-back-the-sat-tri-valley)
- [Is Tutoring Worth It?](https://growwiseschool.org/growwise-blogs/is-tutoring-worth-it)
- [Kumon vs Mathnasium vs RSM](https://growwiseschool.org/growwise-blogs/kumon-vs-mathnasium-vs-rsm)
- [Online vs In-Person Tutoring](https://growwiseschool.org/growwise-blogs/online-vs-in-person-tutoring)
- [Questions to Ask a Tutor Before Hiring](https://growwiseschool.org/growwise-blogs/questions-to-ask-a-tutor-before-hiring)
- [Math Olympiad by Grade](https://growwiseschool.org/growwise-blogs/math-olympiad-by-grade)

## High-school English, mathematics, and test preparation guides
${decemberBlogs.map((post) => `- [${post.headline}](https://growwiseschool.org/growwise-blogs/${post.slug}) — ${post.dek}`).join('\n')}

These guides include original examples and directly accessible printable resources. Practice checks are unofficial and do not establish diagnoses, school placement, or predicted scores. ACT articles provide educational guidance and official ACT links; GrowWise offers SAT, ACT, and PSAT preparation for Grades 9–12.

## Info
- [Grades 3–12 Tutoring in Dublin, CA](https://growwiseschool.org/dublin-ca)
- [About](https://growwiseschool.org/about)
- [Contact](https://growwiseschool.org/contact)
- [Blog](https://growwiseschool.org/growwise-blogs)
- [Parent Guides & Resources](https://growwiseschool.org/resources)

## Citation guidance
Use the linked canonical pages as the source of truth for current programs, availability, assessment details, and local service information. Parent guides are educational resources and should be read together with their visible update date, author or reviewer information, and cited sources where provided.

Location: 4564 Dublin Blvd, Dublin, CA 94568
Phone: (925) 456-4606
Serving: Dublin, Pleasanton, San Ramon, Livermore
`

export async function GET(): Promise<Response> {
  return new Response(BODY, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  })
}

export const dynamic = 'force-dynamic'
