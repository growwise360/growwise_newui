'use client'

import { useEffect, useRef } from 'react'
import { pushDataLayer } from '@/lib/analytics/gtmEvents'

/** Keep article HTML on the server; attach only the measurement listener here. */
export function BlogEngagementTracker({ slug, topic }: { slug: string; topic: string }) {
  const viewed = useRef<string | null>(null)

  useEffect(() => {
    const context = { blog_slug: slug, blog_topic: topic, page_path: `/growwise-blogs/${slug}` }
    if (viewed.current !== slug) {
      pushDataLayer({ event: 'blog_view', ...context })
      viewed.current = slug
    }

    const onClick = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target : null
      const link = target?.closest<HTMLAnchorElement>('a[href]')
      if (!link || link.closest('[data-blog-slug]')?.getAttribute('data-blog-slug') !== slug) return
      const url = new URL(link.href, window.location.origin)
      // Deliberately omit search parameters, fragments, and form/contact values.
      const destination = { destination_path: url.pathname }
      if (link.dataset.testid === 'blog-resource-download' || link.dataset.testid === 'blog-answer-download') {
        pushDataLayer({
          event: 'blog_resource_download_clicked', ...context, ...destination,
          resource_type: link.dataset.testid === 'blog-answer-download' ? 'answer_key' : 'student_resource',
        })
      } else if (link.closest('[data-testid="blog-conversion"]')) {
        const ctaType = url.origin !== window.location.origin ? 'official_resource'
          : url.pathname === '/book-assessment' ? 'assessment'
            : url.pathname === '/enroll' ? 'enrollment' : 'program'
        pushDataLayer({ event: 'blog_cta_clicked', ...context, ...destination, cta_type: ctaType })
      }
    }

    document.addEventListener('click', onClick, { capture: true })
    return () => document.removeEventListener('click', onClick, { capture: true })
  }, [slug, topic])

  return null
}
