'use client';

import Link from 'next/link';
import { useLocale } from 'next-intl';
import { publicPath } from '@/lib/publicPath';
import { useButtonTracking } from '@/lib/analytics/hooks';

export function HomeCampsStrip() {
  const locale = useLocale();
  const { trackCTAClick } = useButtonTracking();

  return (
    <section className="home-camps-strip home-camps-strip-top" aria-label="Free academic assessment">
      <div className="home-camps-strip-left">
        <span className="home-camps-badge">Free</span>
        <span>30-Minute Math &amp; English Assessment · Grades 3–12</span>
      </div>
      <div className="home-camps-strip-right">
        <Link
          href={publicPath('/book-assessment', locale)}
          className="home-camp-btn"
          onClick={() => trackCTAClick('evergreen_assessment_click', 'homepage_top_strip')}
        >
          <span className="home-camp-btn-label">Request Free Assessment →</span>
        </Link>
        <Link
          href={publicPath('/readinesschecklist', locale)}
          className="home-camp-btn-out"
          onClick={() => trackCTAClick('evergreen_self_check_click', 'homepage_top_strip')}
        >
          <span className="home-camp-btn-label">5-Minute Self-Check →</span>
        </Link>
      </div>
    </section>
  );
}
