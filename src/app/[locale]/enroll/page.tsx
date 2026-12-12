import { Suspense } from 'react';
import { EnrollPageJsonLd } from '@/components/seo/EnrollPageJsonLd';
import { SeoPageFallback } from '@/components/seo/SeoPageFallback';
import EnrollPageClient from './EnrollPageClient';

export default function EnrollPage() {
  return (
    <>
      <EnrollPageJsonLd />
      <h1 className="sr-only">Enrollment Inquiry — GrowWise School, Dublin, CA</h1>
      <Suspense
        fallback={
          <SeoPageFallback
            eyebrow="Enrollment inquiry"
            title="Ask about enrolling at GrowWise"
            description="Send an enrollment inquiry for tutoring, academic programs, coding, camps, and readiness support in Dublin, CA. An advisor calls you within 24 hours to recommend the right program path before anything is confirmed."
            links={[
              { href: '/programs', label: 'Explore programs' },
              { href: '/book-assessment', label: 'Request a free assessment' },
              { href: '/contact', label: 'Contact GrowWise' },
            ]}
          />
        }
      >
        <EnrollPageClient />
      </Suspense>
    </>
  );
}
