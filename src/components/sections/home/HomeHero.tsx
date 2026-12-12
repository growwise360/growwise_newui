'use client';

import Link from 'next/link';
import React from 'react';
import { useLocale } from 'next-intl';
import { publicPath } from '@/lib/publicPath';
import { useButtonTracking } from '@/lib/analytics/hooks';

// Academic-only ticker: SAT and Coding & AI have their own homepage pathways
// (HomeAcademicSection, HomeSteamSection), so the hero stays on one academic offer.
const PROGRAM_TICKER_ITEMS = [
  'Math · Grades 3–12',
  'English & Writing',
  '1:1 & Small Groups',
  'Live Online',
  'In-person · Dublin, CA',
] as const;

export function HomeHero() {
  const locale = useLocale();
  const { trackCTAClick } = useButtonTracking();
  const bookAssessmentHref = publicPath('/book-assessment', locale);
  const selfCheckHref = publicPath('/self-check', locale);

  return (
    <div className="hero-carousel-inner">
      <div className="hero-carousel-content">
        {/* P1-05: name the service (subject, grades, location/format) before outcome copy,
            then the free assessment + written next step directly under it. */}
        <div className="hero-headline-wrap hero-headline-wrap-static">
          <h1 className="hero-h1 hero-h1-service">
            Math &amp; English tutoring for grades 3–12 in{' '}
            <span className="hero-highlight-box hero-hl-orange">Dublin, CA and online</span>
          </h1>
        </div>

        <div className="hero-sub-wrap hero-sub-wrap-static">
          <p className="hero-sub hero-assessment-line">
            Start with a free 30-minute assessment and a written next-step plan.
          </p>
          <p className="hero-outcome-line">
            Find the learning gap. Build the skill. See measurable progress.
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
            Request a free 30-minute assessment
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

      </div>
    </div>
  );
}
