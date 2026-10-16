import type { Metadata } from 'next'
import Link from 'next/link'

import { EditorialBlogPage } from '@/components/blogs/EditorialBlogPage'
import BreadcrumbSchema from '@/components/schema/BreadcrumbSchema'
import { generateArticleSchema, generateFAQPageSchema } from '@/lib/seo/structuredData'
import { absoluteSiteUrl, publicPath } from '@/lib/publicPath'
import { getCanonicalSiteUrl } from '@/lib/seo/siteUrl'

const PATH = '/growwise-blogs/thinking-gap-your-kids-arent-distracted' as const
const IMAGE = '/images/blogs/thinking-gap-classroom.webp'
const HEADLINE = 'The Skill Kids Need Most in the AI Era: Learning How to Think'
const DESCRIPTION = 'As AI makes answers easier to obtain, critical thinking, problem-solving, reading, writing, and math reasoning matter more than ever.'
const PUBLISHED = '2026-06-15'
const MODIFIED = '2026-09-02'

const FAQS = [
  { question: 'What is the most important skill for children in the AI era?', answer: 'Critical thinking is the foundational skill: the ability to understand a question, evaluate evidence, test an answer, recognize what is missing, explain reasoning, and decide whether an AI response is accurate and useful.' },
  { question: 'Does AI make subject knowledge less important?', answer: 'No. Students need background knowledge to notice contradictions, weak evidence, unreasonable calculations, and missing context. Knowledge gives critical thinking the material it needs to evaluate an answer.' },
  { question: 'How do math, reading, and writing build critical thinking?', answer: 'Math develops modeling and problem-solving, reading develops comprehension and evidence evaluation, and writing develops organized reasoning. Together they help students judge information instead of merely accepting it.' },
  { question: 'What is productive struggle?', answer: 'Productive struggle is the manageable effort of attempting a task, noticing an error, choosing another strategy, and seeking an appropriate hint. It builds persistence and independence without leaving a child unsupported or overwhelmed.' },
  { question: 'How can parents teach children to question AI?', answer: 'Ask children what they already know, what evidence supports the response, whether it answers the question, what might be missing, how they can verify it, and whether they can explain or apply the idea without the tool.' },
] as const

const RELATED = [
  { title: 'Should Kids Use ChatGPT for Homework?', href: '/growwise-blogs/should-kids-use-chatgpt-for-homework', description: 'Set practical boundaries that keep the student responsible for the work.' },
  { title: 'Tutoring vs. Teaching', href: '/growwise-blogs/tutoring-vs-teaching-what-parents-should-pay-for', description: 'Choose support that develops lasting skills rather than only finished assignments.' },
  { title: 'How to Tell If Tutoring Is Working', href: '/growwise-blogs/how-to-tell-if-tutoring-is-working', description: 'Measure transfer, retention, and growing independence.' },
] as const

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const baseUrl = getCanonicalSiteUrl()
  const url = absoluteSiteUrl(PATH, locale, baseUrl)
  return { title: 'The Most Important Skill for Kids in the AI Era', description: DESCRIPTION, alternates: { canonical: url }, openGraph: { title: HEADLINE, description: DESCRIPTION, url, type: 'article', publishedTime: `${PUBLISHED}T00:00:00.000Z`, modifiedTime: `${MODIFIED}T00:00:00.000Z`, images: [{ url: `${baseUrl}${IMAGE}`, width: 1600, height: 900, alt: 'Students developing critical thinking through discussion and problem-solving' }] } }
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const baseUrl = getCanonicalSiteUrl()
  const pageUrl = absoluteSiteUrl(PATH, locale, baseUrl)
  const article = generateArticleSchema({ headline: HEADLINE, description: DESCRIPTION, url: pageUrl, image: `${baseUrl}${IMAGE}`, datePublished: PUBLISHED, dateModified: MODIFIED, author: { type: 'Organization', name: 'GrowWise Education Team' } })
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(article) }} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(generateFAQPageSchema([...FAQS])) }} />
    <BreadcrumbSchema items={[{ name: 'Home', url: absoluteSiteUrl('/', locale, baseUrl) }, { name: 'Blog', url: absoluteSiteUrl('/growwise-blogs', locale, baseUrl) }, { name: HEADLINE, url: pageUrl }]} />
    <EditorialBlogPage locale={locale} headline={HEADLINE} dek="AI can produce information instantly. Students still need knowledge and reasoning to decide whether an answer is accurate, relevant, logical, and useful." publishedLabel="June 15, 2026" publishedDate={PUBLISHED} modifiedDate="September 2, 2026" image={IMAGE} imageAlt="Students developing critical thinking through reading, writing, and problem-solving" quickAnswer="The most important skill for children in the AI era is critical thinking grounded in real knowledge. Students must be able to evaluate evidence, recognize unreasonable answers, organize ideas, test solutions, and explain their reasoning. AI can provide an answer; education must develop the person who knows what to do with it." faqs={FAQS} faqHeading="Critical thinking in the AI era FAQ" programHref="/academic" programLabel="Explore Math & English Programs" ctaHeadline="Build the learner, not just the assignment" ctaSubtext="GrowWise develops the reasoning, reading, writing, and problem-solving foundations students need to work independently—with or without AI." relatedPosts={RELATED}>
      <p className="lead">Children are growing up with tools that can answer questions, solve equations, summarize books, and draft essays almost instantly.</p>
      <p>That can make knowledge seem less important. If an answer is always available, why remember facts, practice writing, or learn how to solve a problem?</p>
      <p>Because finding an answer and judging an answer are different skills.</p>
      <p>AI can produce information. A student still needs enough knowledge and reasoning to decide whether the response is accurate, relevant, logical, and useful. As tools become more capable, the ability to think becomes more valuable.</p>
      <h2>Critical thinking begins with knowledge</h2>
      <p>Students cannot evaluate an answer in a subject they do not understand at all. Background knowledge helps them notice contradictions, missing context, weak evidence, and unreasonable conclusions.</p>
      <p>A child with strong number sense can recognize that a calculated answer is far too large. A careful reader can notice that a summary misses the author’s main point. A capable writer can tell when polished sentences do not form a coherent argument.</p>
      <p>Knowledge is not the opposite of critical thinking. It gives critical thinking something to work with.</p>
      <h2>Math teaches more than calculation</h2>
      <p>AI and calculators can perform calculations quickly. Math education still matters because students are learning to:</p>
      <ul><li>Represent a situation</li><li>Identify relevant information</li><li>Choose a strategy</li><li>Recognize patterns</li><li>Test a solution</li><li>Explain why an answer makes sense</li><li>Revise an approach when it fails</li></ul>
      <p>These habits extend beyond math class. They help students make decisions, analyze claims, and solve unfamiliar problems.</p>
      <h2>Writing develops reasoning</h2>
      <p>Writing forces students to slow down and organize thought. They must decide what they mean, select evidence, connect ideas, and consider the reader.</p>
      <p>An AI-generated essay may be grammatically smooth, but the process of writing is where the student learns to build and communicate an argument. Students need opportunities to draft imperfectly, receive focused feedback, and revise their own work.</p>
      <h2>Reading builds judgment</h2>
      <p>Students need more than the ability to locate text. They need to identify the main idea, interpret vocabulary, recognize point of view, compare sources, trace evidence, and separate fact from assertion.</p>
      <p>A student who asks “What is the evidence?” and “Does this conclusion follow?” is better prepared to evaluate books, articles, and AI-generated responses.</p>
      <h2>Productive struggle builds independence</h2>
      <p>Thinking often feels slow. Students make an attempt, discover a mistake, and try again. That process can be frustrating, especially when a tool offers an immediate solution.</p>
      <p>Productive struggle teaches students that confusion is not failure. The goal is not maximum frustration. It is the right level of challenge with enough support for the student to keep moving.</p>
      <h2>Teach children to question AI</h2>
      <ul><li>What do I already know about this topic?</li><li>Does this answer actually address the question?</li><li>What evidence supports it?</li><li>Can I verify the facts or calculation?</li><li>Is anything important missing?</li><li>Could there be another interpretation or method?</li><li>Can I explain the response in my own words?</li><li>Can I complete a similar task without the tool?</li></ul>
      <p>These questions turn AI from an answer machine into an object of analysis. Parents can also use our guide to <Link href={publicPath('/growwise-blogs/should-kids-use-chatgpt-for-homework', locale)}>responsible ChatGPT use for homework</Link> to set practical boundaries.</p>
      <h2>What parents can do at home</h2>
      <ul><li>Ask how children reached an answer, not only whether it is correct.</li><li>Invite more than one solution or interpretation.</li><li>Let children attempt work before offering help.</li><li>Discuss mistakes as information.</li><li>Ask for evidence during reading conversations.</li><li>Encourage rough drafts and revision.</li><li>Set clear rules for when and how AI may be used.</li><li>Praise persistence, explanation, and improvement.</li></ul>
      <h2>Build the learner, not just the assignment</h2>
      <p>The tools students use will continue to change. The need to reason, communicate, evaluate, and learn will remain.</p>
      <p>GrowWise focuses on more than completing homework. Through structured Math and English teaching, continuous assessment, and verification of mastery, students build foundations they can use independently—even when the question looks different and no one is standing beside them.</p>
      <p><strong>AI can provide an answer. Education should develop the person who knows what to do with it.</strong></p>
    </EditorialBlogPage>
  </>
}
