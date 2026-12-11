import { StrictMode } from 'react'
import Link from 'next/link'
import { render, fireEvent, screen, cleanup } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test } from '@jest/globals'
import { BlogEngagementTracker } from '../BlogEngagementTracker'

type AnalyticsWindow = Window & { dataLayer?: Record<string, unknown>[] }
const events = () => (window as AnalyticsWindow).dataLayer ?? []

beforeEach(() => { (window as AnalyticsWindow).dataLayer = [] })
afterEach(cleanup)

function Fixture() {
  return <StrictMode><div data-blog-slug="essay-guide">
    <BlogEngagementTracker slug="essay-guide" topic="High-school English" />
    <a href="/downloads/blogs-dec/essay.pdf" data-testid="blog-resource-download" onClick={e => e.preventDefault()}>Student PDF</a>
    <a href="/downloads/blogs-dec/essay-answer-key.pdf" data-testid="blog-answer-download" onClick={e => e.preventDefault()}>Key</a>
    <div data-testid="blog-conversion"><Link href="/book-assessment?email=private@example.com#contact" onClick={e => e.preventDefault()}>Assessment</Link></div>
  </div><a href="/unrelated.pdf" onClick={e => e.preventDefault()}>Unrelated</a></StrictMode>
}

describe('Blog engagement measurement', () => {
  test('emits one article view through Strict Mode effect replay', () => {
    render(<Fixture />)
    expect(events()).toEqual([{ event: 'blog_view', blog_slug: 'essay-guide', blog_topic: 'High-school English', page_path: '/growwise-blogs/essay-guide' }])
  })

  test('distinguishes student and answer downloads without counting unrelated links', () => {
    render(<Fixture />)
    fireEvent.click(screen.getByText('Student PDF'))
    fireEvent.click(screen.getByText('Key'))
    fireEvent.click(screen.getByText('Unrelated'))
    expect(events().filter(e => e.event === 'blog_resource_download_clicked').map(e => e.resource_type)).toEqual(['student_resource', 'answer_key'])
    expect(events()).toHaveLength(3)
  })

  test('records the assessment destination without query values or contact details', () => {
    render(<Fixture />)
    fireEvent.click(screen.getByText('Assessment'))
    expect(events().at(-1)).toEqual({ event: 'blog_cta_clicked', blog_slug: 'essay-guide', blog_topic: 'High-school English', page_path: '/growwise-blogs/essay-guide', destination_path: '/book-assessment', cta_type: 'assessment' })
    expect(JSON.stringify(events())).not.toContain('private@example.com')
  })
})
