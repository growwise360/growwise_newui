/** @jest-environment node */
import fs from 'node:fs'
import { describe, test, expect } from '@jest/globals'
import path from 'node:path'
import { renderToStaticMarkup } from 'react-dom/server'
import { DECEMBER_BLOG_POSTS } from '@/data/december-blog-posts'
import manifest from '@/data/december-blog-manifest.json'
import bodies from '@/data/december-blog-bodies.json'
import resources from '../../../content/blogs-dec/resources.json'
import { PUBLIC_SITEMAP_PATHS } from '@/lib/seo/public-paths'
import { buildBlogUrls } from '@/lib/seo/sitemapData'
import { BlogPostConversionSection } from '@/components/blogs/BlogPostConversionSection'

describe('December high-school learning collection', () => {
  test('delivers all 24 distinct articles with original content and real free downloads', () => {
    expect(DECEMBER_BLOG_POSTS).toHaveLength(24)
    expect(new Set(manifest.map((post) => post.slug)).size).toBe(24)
    expect(new Set(manifest.map((post) => post.seoTitle)).size).toBe(24)
    for (const post of manifest) {
      const markdown = (bodies as Record<string, string>)[post.slug]
      expect(markdown.split(/\s+/).length).toBeGreaterThan(350)
      expect(markdown).toBe(fs.readFileSync(path.join(process.cwd(), 'content/blogs-dec', `${post.slug}.md`), 'utf8'))
      expect(markdown).not.toMatch(/\b(?:TODO|TBD|lorem ipsum|coming soon)\b/i)
      expect(post.quickAnswer.length).toBeGreaterThan(120)
      expect(post.sources.length).toBeGreaterThan(0)
      for (const href of [post.resource.href, 'answerHref' in post.resource ? post.resource.answerHref : undefined]) {
        if (!href) continue
        const pdf = fs.readFileSync(path.join(process.cwd(), 'public', href))
        expect(pdf.subarray(0, 5).toString()).toBe('%PDF-')
      }
      expect(fs.readFileSync(path.join(process.cwd(), 'public', post.image)).subarray(1, 4).toString()).toBe('PNG')
    }
  })

  test('registers every new article in routing, sitemap, and llms discovery', () => {
    const sitemap = buildBlogUrls('https://growwiseschool.org')
    for (const post of manifest) {
      const href = `/growwise-blogs/${post.slug}`
      expect(PUBLIC_SITEMAP_PATHS).toContain(href)
      expect(sitemap.filter((entry) => entry.loc === `https://growwiseschool.org${href}`)).toHaveLength(1)
    }
    const llms = fs.readFileSync(path.join(process.cwd(), 'src/app/llms.txt/route.ts'), 'utf8')
    expect(llms).toContain("import decemberBlogs from '@/data/december-blog-manifest.json'")
    expect(llms).toContain('decemberBlogs.map')
  })

  test('has no new orphan and resolves every new article cross-link', () => {
    const known = new Set<string>(PUBLIC_SITEMAP_PATHS)
    for (const post of manifest) {
      const target = `/growwise-blogs/${post.slug}`
      expect(manifest.some((other) => other.slug !== post.slug && other.relatedPosts.some((link) => link.href === target))).toBe(true)
      for (const link of post.relatedPosts) expect(known.has(link.href)).toBe(true)
      const internal = [...(bodies as Record<string, string>)[post.slug].matchAll(/\]\((\/[^)]+)\)/g)]
      for (const [, href] of internal) expect(known.has(href.split(/[?#]/)[0])).toBe(true)
    }
  })

  test('preserves promised question counts and separate worked keys', () => {
    const expected: Record<number, number> = { 2: 3, 3: 8, 5: 2, 6: 2, 11: 12, 12: 12, 15: 9, 16: 12, 17: 3, 21: 11, 22: 2 }
    for (const post of manifest) {
      const resource = (resources as Record<string, { questions: { prompt: string; answer: string }[] }>)[post.slug]
      expect(resource.questions).toHaveLength(expected[post.id] ?? 0)
      for (const question of resource.questions) {
        expect(question.prompt).toMatch(/\S/)
        expect(question.answer.length).toBeGreaterThan(40)
      }
    }
  })

  test('keeps ACT resources honest and removes duplicate assessment buttons', () => {
    for (const id of [23, 24]) {
      const post = DECEMBER_BLOG_POSTS[id - 1]
      const markup = renderToStaticMarkup(<BlogPostConversionSection locale="en" programHref={post.programHref} programLabel={post.programLabel} assessmentHref={post.assessmentHref} showEnrollment={post.showEnrollment} relatedPosts={post.relatedPosts} />)
      expect(post.assessmentHref).toBe(false)
      expect(markup).toContain('https://www.act.org/')
      expect(markup).not.toContain('href="/book-assessment')
      expect(markup).not.toContain('href="/enroll')
    }
    const markup = renderToStaticMarkup(<BlogPostConversionSection locale="en" programHref="/book-assessment" programLabel="Request assessment" showEnrollment={false} />)
    expect(markup.match(/href="\/book-assessment"/g)).toHaveLength(1)
  })
})
