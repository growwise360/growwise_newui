import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from '@jest/globals'

const ROOT = process.cwd()

const pages = [
  {
    slug: 'tutoring-vs-teaching-what-parents-should-pay-for',
    headline: 'Tutoring vs. Teaching: What Should Parents Actually Be Paying For?',
    image: '/images/blogs/tutoring-vs-teaching-structured-learning.webp',
  },
  {
    slug: 'how-to-tell-if-tutoring-is-working',
    headline: 'How Can You Tell Whether Tutoring Is Actually Working?',
    image: '/images/blogs/how-to-tell-if-tutoring-is-working.webp',
  },
  {
    slug: 'thinking-gap-your-kids-arent-distracted',
    headline: 'The Skill Kids Need Most in the AI Era: Learning How to Think',
    image: '/images/blogs/thinking-gap-classroom.webp',
  },
] as const

describe('tutoring and critical-thinking blog cluster', () => {
  test.each(pages)('$slug has answer-first content and complete structured data', ({ slug, headline, image }) => {
    const source = fs.readFileSync(
      path.join(ROOT, `src/app/[locale]/growwise-blogs/${slug}/page.tsx`),
      'utf8'
    )

    expect(source).toContain(headline)
    expect(source).toContain(image)
    expect(source).toContain('generateMetadata')
    expect(source).toContain('generateArticleSchema')
    expect(source).toContain('generateFAQPageSchema')
    expect(source).toContain('BreadcrumbSchema')
    expect(source).toContain('quickAnswer=')
  })

  test('new routes are registered in public paths and sitemap data', () => {
    const publicPaths = fs.readFileSync(path.join(ROOT, 'src/lib/seo/public-paths.ts'), 'utf8')
    const sitemapData = fs.readFileSync(path.join(ROOT, 'src/lib/seo/sitemapData.ts'), 'utf8')
    const lastmod = fs.readFileSync(path.join(ROOT, 'src/lib/seo/sitemap-lastmod.json'), 'utf8')

    for (const slug of pages.slice(0, 2).map((page) => page.slug)) {
      const route = `/growwise-blogs/${slug}`
      expect(publicPaths).toContain(route)
      expect(sitemapData).toContain(route)
      expect(lastmod).toContain(route)
    }
  })
})
