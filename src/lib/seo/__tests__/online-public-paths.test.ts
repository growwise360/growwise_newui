import { describe, expect, it } from '@jest/globals'
import { ONLINE_SCIENCE_COURSES, PUBLISHED_ONLINE_SCIENCE_COURSES } from '@/data/online-science-courses'
import { PUBLIC_SITEMAP_PATHS } from '@/lib/seo/public-paths'
import { buildPagesUrls } from '@/lib/seo/sitemapData'

const onlinePaths = [
  '/online-tutoring',
  ...PUBLISHED_ONLINE_SCIENCE_COURSES.map(({ slug }) => `/academic/science/${slug}`),
]
const hiddenSciencePaths = ONLINE_SCIENCE_COURSES.filter((course) => !PUBLISHED_ONLINE_SCIENCE_COURSES.some(({ slug }) => slug === course.slug)).map(({ slug }) => `/academic/science/${slug}`)

describe('online launch paths admitted by the public-route guard', () => {
  it.each(onlinePaths)('%s is reachable and has one pages-sitemap entry', (path) => {
    expect(PUBLIC_SITEMAP_PATHS).toContain(path)
    const urls = buildPagesUrls('https://growwiseschool.org', '2026-11-06')
    expect(urls.filter(({ loc }) => loc === `https://growwiseschool.org${path}`)).toHaveLength(1)
  })
})

describe('hidden online science courses', () => {
  it.each(hiddenSciencePaths)('%s is left out of the public routes and the sitemap', (path) => {
    expect(PUBLIC_SITEMAP_PATHS).not.toContain(path)
    const urls = buildPagesUrls('https://growwiseschool.org', '2026-11-06')
    expect(urls.some(({ loc }) => loc === `https://growwiseschool.org${path}`)).toBe(false)
  })
})

describe('/pricing is public and indexed (prices public, 2026-12-13)', () => {
  it('has one pages-sitemap entry and is in the sitemap path list', () => {
    expect(PUBLIC_SITEMAP_PATHS).toContain('/pricing')
    const urls = buildPagesUrls('https://growwiseschool.org', '2026-11-06')
    expect(urls.filter(({ loc }) => loc === 'https://growwiseschool.org/pricing')).toHaveLength(1)
  })
})
