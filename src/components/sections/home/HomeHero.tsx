'use client';

import Link from 'next/link';
import React from 'react';
import { useLocale } from 'next-intl';
import { publicPath } from '@/lib/publicPath';
import { useButtonTracking } from '@/lib/analytics/hooks';

const PROGRAM_TICKER_ITEMS = [
  'Math · Grades 3–12',
  'English & Writing',
  'SAT Prep',
  '1:1 & Small Groups',
  'Live Online',
  'In-person · Dublin, CA',
] as const;

const META_ITEMS = [
  '387+ Students',
  '4.9★ Google',
  '98% Parent Satisfaction',
] as const;

export function HomeHero() {
  const locale = useLocale();
  const { trackCTAClick } = useButtonTracking();
  const bookAssessmentHref = publicPath('/book-assessment', locale);
  const selfCheckHref = publicPath('/self-check', locale);

  return (
    <div className="hero-carousel-inner">
      <div className="hero-carousel-content">
        <p className="pre-tag hero-trust-line hero-trust-line-top">
          Grades 3–12 · Dublin, CA + Live Online
        </p>

        <div className="hero-headline-wrap hero-headline-wrap-static">
          <h1 className="hero-h1">
            Find the learning gap.
            <br />
            <span className="hero-highlight-box hero-hl-orange">Build the skill.</span>
            <br />
            See measurable progress.
          </h1>
        </div>

        <div className="hero-sub-wrap hero-sub-wrap-static">
          <p className="hero-sub">
            Assessment-led Math and English teaching that helps students improve grades,
            confidence, and independence.
          </p>
        </div>

        <div className="hero-ticker-wrap" aria-hidden>
          <div className="hero-ticker-track">
            {[...PROGRAM_TICKER_ITEMS, ...PROGRAM_TICKER_ITEMS].map((item, index) => (
              <span key={`${item}-${index}`} className="hero-ticker-item">
                <span className="hero-ticker-sep" />
                {item}
              </span>
            ))}
          </div>
        </div>

        <div className="hero-cta-wrap hero-cta-wrap-static">
          <Link
            href={bookAssessmentHref}
            className="hero-btn-orange hero-btn-primary"
            onClick={() => trackCTAClick('hero_cta_assessment_click', 'homepage_hero')}
          >
            Book My Child&apos;s Free Assessment
          </Link>
          <div className="hero-secondary-block">
            <Link
              href={selfCheckHref}
              className="hero-link-secondary"
              onClick={() => trackCTAClick('hero_diagnostic_report_click', 'homepage_hero')}
            >
              Take the 5-Minute Academic Self-Check
            </Link>
            <p className="hero-secondary-helper">
              Start with a clear next step. No pressure to enroll.
            </p>
          </div>
        </div>

        <div className="hero-proof-row">
          <div className="hero-meta-row" role="group" aria-label="GrowWise family results">
            {META_ITEMS.map((item, index) => (
              <React.Fragment key={item}>
                {index > 0 ? <span className="hero-meta-sep" aria-hidden /> : null}
                <span className="hero-meta-item hero-meta-stat">{item}</span>
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
