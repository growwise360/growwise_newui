import { describe, it, expect } from '@jest/globals'
import { readFileSync } from 'fs'
import { join } from 'path'

import {
  FREE_COURSES_SITE_URL,
  FREE_ONLINE_COURSE_GROUPS,
  freeCourseHref,
} from '@/data/free-online-courses'
import { getMetadataConfig } from '@/lib/seo/metadataConfig'
import { buildPagesPaths } from '@/lib/seo/sitemapData'
import lastmod from '@/lib/seo/sitemap-lastmod.json'

const PATH = '/resources/free-courses'

describe('free online courses page data', () => {
  const courses = FREE_ONLINE_COURSE_GROUPS.flatMap((group) => group.courses)

  it('lists the 12 courses on the course site with unique slugs', () => {
    expect(courses).toHaveLength(12)
    expect(new Set(courses.map((course) => course.slug)).size).toBe(courses.length)
  })

  it('links every course to its page on thegrowwise.com', () => {
    expect(FREE_COURSES_SITE_URL).toBe('https://thegrowwise.com/courses/')
    for (const course of courses) {
      expect(freeCourseHref(course.slug)).toBe(`https://thegrowwise.com/courses/${course.slug}/`)
    }
  })

  it('uses the course site titles, not the URL slugs', () => {
    const bySlug = Object.fromEntries(courses.map((course) => [course.slug, course.title]))
    expect(bySlug['math-assessment-grade-6']).toBe('Math Assessment Grade 7')
    expect(bySlug['math-assessment-grade-6-2']).toBe('Math Assessment Grade 6')
    expect(bySlug['math-gap-pattern-finder-grade-3']).toBe('Grade 3 Math Mistake Self-Check')
  })
})

describe('free online courses page SEO registration', () => {
  it('has metadata, a sitemap entry, and a lastmod date', () => {
    const meta = getMetadataConfig(PATH)
    expect(meta?.path).toBe(PATH)
    expect(meta?.title).toMatch(/Free Online Courses/)
    expect(buildPagesPaths()).toContain(PATH)
    expect((lastmod as Record<string, string>)[PATH]).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })

  it('is linked from the footer bar instead of describing the courses as the GrowWise assessment', () => {
    const bar = readFileSync(join(process.cwd(), 'src/components/layout/ParentResourcesBar.tsx'), 'utf8')
    expect(bar).toContain(`href="${PATH}"`)
    expect(bar).toContain('Free Online Courses &amp; Self-Assessments')
    expect(bar).not.toContain('Browse Free Assessments')
  })
})
