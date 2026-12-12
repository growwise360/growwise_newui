/**
 * @jest-environment node
 */
import { NextRequest, NextResponse } from 'next/server'

import middleware from '@/middleware'

// next-intl ships ESM that Jest does not transform. The hard-404 gate under test
// runs before next-intl, so a pass-through stub is enough here.
jest.mock('next-intl/middleware', () => ({
  __esModule: true,
  default: () => () => NextResponse.next(),
}))
import { ONLINE_SCIENCE_COURSES, PUBLISHED_ONLINE_SCIENCE_COURSES } from '@/data/online-science-courses'
import { buildBlogPaths, buildPagesPaths } from '@/lib/seo/sitemapData'

const ORIGIN = 'https://growwiseschool.org'

/**
 * The production middleware hard-404s any public path missing from
 * KNOWN_PUBLIC_PATHS (local dev on localhost bypasses this). A page that is in
 * the sitemap but not on that list works locally and 404s in production.
 */
function productionStatus(pathname: string): number {
  const env = process.env as Record<string, string | undefined>
  const previous = env.NODE_ENV
  env.NODE_ENV = 'production'
  try {
    const request = new NextRequest(new URL(pathname, ORIGIN), {
      headers: { host: 'growwiseschool.org', 'x-forwarded-proto': 'https' },
    })
    return middleware(request).status
  } finally {
    env.NODE_ENV = previous
  }
}

describe('sitemap paths are reachable through production middleware', () => {
  it('never hard-404s a path listed in the sitemap', () => {
    const notFound = [...buildPagesPaths(), ...buildBlogPaths()].filter(
      (pathname) => productionStatus(pathname) === 404,
    )
    expect(notFound).toEqual([])
  })

  it('serves the online launch pages and every published science course page', () => {
    const paths = [
      '/pricing',
      '/online-tutoring',
      ...PUBLISHED_ONLINE_SCIENCE_COURSES.map((course) => `/academic/science/${course.slug}`),
    ]
    for (const pathname of paths) {
      expect({ pathname, status: productionStatus(pathname) }).not.toMatchObject({ status: 404 })
    }
  })

  it('hard-404s hidden science course pages', () => {
    const hidden = ONLINE_SCIENCE_COURSES.filter((course) => !PUBLISHED_ONLINE_SCIENCE_COURSES.includes(course))
    for (const course of hidden) {
      expect(productionStatus(`/academic/science/${course.slug}`)).toBe(404)
    }
  })

  it('still hard-404s an unknown path', () => {
    expect(productionStatus('/definitely-not-a-real-page')).toBe(404)
  })
})
