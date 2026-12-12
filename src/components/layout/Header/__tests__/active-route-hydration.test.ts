import { describe, expect, test } from '@jest/globals'
import { isDropdownItemPathActive } from '../utils'

describe('header active state across internal locale rewrites', () => {
  test.each(['/growwise-blogs', '/growwise-blogs/high-school-essay-writing-format'])('matches server and client paths for %s', (pathname) => {
    const item = { href: '/growwise-blogs' }
    expect(isDropdownItemPathActive(item, pathname, 'en')).toBe(true)
    expect(isDropdownItemPathActive(item, `/en${pathname}`, 'en')).toBe(true)
    expect(isDropdownItemPathActive(item, '/academic/english', 'en')).toBe(false)
  })
})
