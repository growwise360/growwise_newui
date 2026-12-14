'use client';

import { useState, useRef, useEffect, useLayoutEffect, useMemo, useCallback } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import Link from 'next/link';
import { useTranslations, useLocale } from 'next-intl';
import { useRouter } from 'next/navigation';
import type { SummerCampFaqItem } from './SummerCampPageFaq';
import { getSummerHubVisibleFaqs } from '@/lib/schema/summer-hub-jsonld-faqs';
import {
  fetchSummerCampData,
  filterSummerCampHubPrograms,
  getDefaultSummerCampData,
  type Program,
  type OlympiadTierConfig,
} from '@/lib/summer-camp-data';
import { createLocaleUrl } from '@/components/layout/Header/utils';
import { publicPath } from '@/lib/publicPath';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  type SummerCampGrade,
  type SummerCampInterest,
} from '@/lib/summercamp-keys';
import { isAutomatedAuditEnvironment } from '@/lib/consent';
import canonicalSummerCampEn from '@/i18n/messages/summer-camp-canonical-en.json';
import {
  SUMMER_CAMP_PROGRAM_TRACK_ORDER,
  getSummerCampProgramTrack,
  orderProgramsBySummerCampTrack,
  type SummerCampProgramTrack,
} from '@/lib/summer-camp-program-groups';
import { SummerCampTrustBlock } from '@/components/camps/SummerCampTrustBlock';
import { FeaturedCampGuidesSection } from '@/components/camps/FeaturedCampGuidesSection';
import { SummerCampParentsKnowStrip } from '@/components/camps/SummerCampParentsKnowStrip';
import { SummerCampEmptySlotsPanel } from '@/components/camps/SummerCampUI';
import { trackGenerateLead } from '@/lib/analytics/gtmEvents';
import {
  SUMMER_EARLY_BIRD_WAITLIST_PATH,
  isSummerCamp2026Past,
} from '@/lib/camps/cohort-status';
const SummerCampGuideLeadDialog = dynamic(
  () => import('./SummerCampGuideLeadDialog').then((m) => ({ default: m.SummerCampGuideLeadDialog })),
  { ssr: false },
);

/**
 * Slim English-only hero + conversion copy (~4KB) for this page.
 * Keeps marketing strings identical on every locale URL; update alongside `en.json` → `summerCamp.hero` / `conversion`.
 */
const SUMMER_CAMP_HERO_EN = canonicalSummerCampEn.hero;
const SC = canonicalSummerCampEn.conversion;
/**
 * Copy used once Summer 2026 has ended: the page becomes "Summer 2027 — coming soon"
 * (no reserve/checkout, no 2026 weeks or prices, no scarcity). 2027 dates/prices are not
 * shown until the business confirms them.
 */
const SC_ENDED = canonicalSummerCampEn.seasonEnded;

/** Module-scoped default data — avoids per-render `getDefaultSummerCampData()` calls (singleton inside that fn anyway). */
const DEFAULT_CAMP_DATA = getDefaultSummerCampData();
const DEFAULT_HUB_PROGRAMS = filterSummerCampHubPrograms(DEFAULT_CAMP_DATA.programs);

const ProgramList = dynamic(
  () => import('@/components/camps/SummerCampProgramList').then((m) => ({ default: m.ProgramList })),
  { ssr: true }
);
const SummerCampPageFaq = dynamic(
  () => import('./SummerCampPageFaq').then((m) => ({ default: m.SummerCampPageFaq })),
  {
    ssr: false,
    loading: () => (
      <section className="py-16 md:py-24 bg-white border-t border-slate-200" aria-hidden="true">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="h-20 bg-slate-100 rounded-xl animate-pulse"
              aria-hidden="true"
            />
          ))}
        </div>
      </section>
    ),
  }
);
// Radix Select/Dialog generate non-deterministic aria-controls IDs; render only on client to avoid hydration mismatch.
const SlotsPanel = dynamic(
  () => import('@/components/camps/SummerCampUI').then((m) => ({ default: m.SlotsPanel })),
  {
    ssr: false,
    loading: () => (
      <div
        className="rounded-2xl border border-slate-200 bg-white/80 p-6 animate-pulse min-h-[320px]"
        aria-hidden="true"
      />
    ),
  }
);

export type { SummerCampFaqItem };

/** Booking grid filter: all programs, one program track, or full-day-only (e.g. robotics, Young Authors). */
type ProgramTrackFilter = 'all' | SummerCampProgramTrack | 'fullDay';

const summerCampSelectClass = cn(
  'flex h-11 w-full rounded-md border border-input bg-input-background px-3 py-2 text-sm md:text-base',
  'text-foreground outline-none transition-[color,box-shadow]',
  'focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]',
  'disabled:cursor-not-allowed disabled:opacity-50',
  'aria-invalid:border-destructive aria-invalid:ring-destructive/20'
);

/** Timed guide modal: after LCP window — idle 8s or scroll past 25% (whichever first). */
const SUMMERCAMP_POPUP_DISMISSED_KEY = 'summercamp_popup_dismissed';
const SUMMERCAMP_SUBMITTED_KEY = 'summercamp_submitted';
const SUMMERCAMP_TIMED_POPUP_MS = 8000;
const SUMMERCAMP_SCROLL_POPUP_RATIO = 0.25;
/** Ignore Radix duplicate `onOpenChange(false)` immediately after open (timestamp set in `markGuideModalOpenIntent`). */
const GUIDE_MODAL_SPURIOUS_CLOSE_MS = 150;
/** `?openGuide=1` — force timed popup (bypass localStorage) and allow in webdriver/Lighthouse for QA. */
const OPEN_GUIDE_QUERY = 'openGuide';

/** Defer work off the critical path (FAQ fetch, route prefetch). Falls back to setTimeout. */
function scheduleIdleTask(cb: () => void, timeoutMs = 2200): () => void {
  if (typeof requestIdleCallback !== 'undefined') {
    const id = requestIdleCallback(() => cb(), { timeout: timeoutMs });
    return () => cancelIdleCallback(id);
  }
  const id = window.setTimeout(cb, 1);
  return () => clearTimeout(id);
}

export default function SummerCampPage() {
  const t = useTranslations('summerCamp');
  const locale = useLocale();
  const router = useRouter();
  const [programs, setPrograms] = useState<Program[]>(DEFAULT_CAMP_DATA.programs);
  const [olympiadTierConfigs, setOlympiadTierConfigs] = useState<OlympiadTierConfig[]>(
    DEFAULT_CAMP_DATA.olympiadTierConfigs
  );
  // English data is already loaded from the static bundle; no skeleton needed on first render.
  const [programsLoading, setProgramsLoading] = useState(false);
  const [selectedProgram, setSelectedProgram] = useState<Program | null>(DEFAULT_HUB_PROGRAMS[0] ?? null);
  const hubPrograms = useMemo(() => filterSummerCampHubPrograms(programs), [programs]);
  const [programTrackFilter, setProgramTrackFilter] = useState<ProgramTrackFilter>('all');
  const faqs = useMemo(() => getSummerHubVisibleFaqs(), []);
  const [summerCampEmail, setSummerCampEmail] = useState('');
  const [summerCampParentName, setSummerCampParentName] = useState('');
  const [summerCampPhone, setSummerCampPhone] = useState('');
  const [summerCampInterest, setSummerCampInterest] = useState<SummerCampInterest | ''>('');
  const [summerCampChildGrade, setSummerCampChildGrade] = useState<SummerCampGrade | ''>('');
  const [summerCampStatus, setSummerCampStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const [summerCampErrorKind, setSummerCampErrorKind] = useState<
    'invalid_form' | 'invalid_email' | 'server' | null
  >(null);
  /** API `error` string or dev hint when the response was not JSON (e.g. HTML error page). */
  const [summerCampErrorDetail, setSummerCampErrorDetail] = useState<string | null>(null);
  const [faqMount, setFaqMount] = useState(false);
  const [showStickyCta, setShowStickyCta] = useState(false);
  const [enrollmentPanelInView, setEnrollmentPanelInView] = useState(false);
  const [guideModalOpen, setGuideModalOpen] = useState(false);
  /** The lead modal serves two forms: the 2026 camp guide, and the Summer 2027 early-bird waitlist. */
  const [leadMode, setLeadMode] = useState<'guide' | 'waitlist'>('guide');
  const [waitlistSubmitted, setWaitlistSubmitted] = useState(false);
  const guideModalUserDismissedRef = useRef(false);
  /** Set synchronously before `setGuideModalOpen(true)` so Radix never sees `onOpenChange(false)` with a null timestamp. */
  const guideModalOpenedAtRef = useRef<number | null>(null);
  const slotsSectionRef = useRef<HTMLElement>(null);
  const shouldScrollToPanelRef = useRef(false);
  const faqSentinelRef = useRef<HTMLDivElement>(null);
  /**
   * Summer 2026 ended (America/Los_Angeles): page shows "Summer 2027 — coming soon", the booking
   * panel hides 2026 weeks/prices, and CTAs open the early-bird waitlist modal (the contact
   * form link stays as the no-JS fallback).
   */
  const seasonEnded = useMemo(() => isSummerCamp2026Past(), []);
  const nextDatesHref = publicPath(SUMMER_EARLY_BIRD_WAITLIST_PATH, locale);
  const markGuideModalOpenIntent = useCallback(() => {
    guideModalOpenedAtRef.current = Date.now();
  }, []);

  const openGuideModal = useCallback(() => {
    guideModalUserDismissedRef.current = false;
    setLeadMode('guide');
    markGuideModalOpenIntent();
    setGuideModalOpen(true);
  }, [markGuideModalOpenIntent]);

  /** "Join Early-Bird Waitlist" buttons: open the waitlist modal; the link href is the no-JS fallback. */
  const openWaitlistModal = useCallback(
    (e?: React.MouseEvent<HTMLAnchorElement>) => {
      e?.preventDefault();
      guideModalUserDismissedRef.current = false;
      setLeadMode('waitlist');
      setWaitlistSubmitted(false);
      markGuideModalOpenIntent();
      setGuideModalOpen(true);
    },
    [markGuideModalOpenIntent],
  );

  /** Guide modal: after LCP — 8s timer or scroll past 25%, if not dismissed/submitted. */
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const shouldForce = () => {
      try {
        return new URLSearchParams(window.location.search).get(OPEN_GUIDE_QUERY) === '1';
      } catch {
        return false;
      }
    };

    if (!shouldForce() && isAutomatedAuditEnvironment()) return;

    const shouldSkipByStorage = () => {
      if (shouldForce()) return false;
      try {
        return (
          window.localStorage.getItem(SUMMERCAMP_POPUP_DISMISSED_KEY) === 'true' ||
          window.localStorage.getItem(SUMMERCAMP_SUBMITTED_KEY) === 'true'
        );
      } catch {
        return true;
      }
    };

    if (shouldSkipByStorage()) return;
    // The camp guide emails the 2026 brochure; do not auto-open it while 2027 is "coming soon".
    // Explicit requests (?openGuide=1, #lead-capture links) still open it.
    if (!shouldForce() && isSummerCamp2026Past()) return;

    let opened = false;
    const tryOpen = () => {
      if (opened || shouldSkipByStorage()) return;
      opened = true;
      openGuideModal();
    };

    const onScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) return;
      if (window.scrollY / docHeight >= SUMMERCAMP_SCROLL_POPUP_RATIO) {
        tryOpen();
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    const id = window.setTimeout(tryOpen, SUMMERCAMP_TIMED_POPUP_MS);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(id);
    };
  }, [openGuideModal]);

  const handleGuideModalOpenChange = useCallback((open: boolean) => {
    if (!open) {
      const openedAt = guideModalOpenedAtRef.current;
      if (openedAt == null) {
        setGuideModalOpen(false);
        return;
      }
      if (Date.now() - openedAt < GUIDE_MODAL_SPURIOUS_CLOSE_MS) return;
      guideModalUserDismissedRef.current = true;
      try {
        if (leadMode === 'guide' && window.localStorage.getItem(SUMMERCAMP_SUBMITTED_KEY) !== 'true') {
          window.localStorage.setItem(SUMMERCAMP_POPUP_DISMISSED_KEY, 'true');
        }
      } catch {
        // storage blocked
      }
      guideModalOpenedAtRef.current = null;
    }
    setGuideModalOpen(open);
  }, [leadMode]);

  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const handleSelectProgram = useCallback((p: Program) => {
    setSelectedProgram(p);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      shouldScrollToPanelRef.current = true;
    }
  }, []);

  useEffect(() => {
    if (!shouldScrollToPanelRef.current || !selectedProgram) return;
    if (typeof window === 'undefined' || window.innerWidth >= 1024) return;
    shouldScrollToPanelRef.current = false;
    requestAnimationFrame(() => {
      document.getElementById('slots-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }, [selectedProgram]);

  const clearSummerCampError = () => {
    if (summerCampStatus === 'error') {
      setSummerCampStatus('idle');
      setSummerCampErrorKind(null);
      setSummerCampErrorDetail(null);
    }
  };

  const handleSummerCampFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const emailTrim = summerCampEmail.trim();
    const phoneTrim = summerCampPhone.trim();
    const parentOk = summerCampParentName.trim().length >= 2;
    const gradeOk = summerCampChildGrade !== '';
    const interestOk = summerCampInterest !== '';
    const emailOk = EMAIL_REGEX.test(emailTrim);

    if (!parentOk || !gradeOk || !interestOk) {
      setSummerCampStatus('error');
      setSummerCampErrorKind('invalid_form');
      return;
    }
    if (!emailOk) {
      setSummerCampStatus('error');
      setSummerCampErrorKind('invalid_email');
      return;
    }

    setSummerCampStatus('loading');
    setSummerCampErrorKind(null);
    setSummerCampErrorDetail(null);
    try {
      const isWaitlist = leadMode === 'waitlist';
      const res = await fetch('/api/summer-camp-summercamp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          parentName: summerCampParentName.trim(),
          childGrade: summerCampChildGrade,
          campInterest: summerCampInterest,
          email: emailTrim,
          locale,
          ...(isWaitlist ? { mode: 'waitlist', phone: phoneTrim } : {}),
        }),
      });
      const raw = await res.text();
      let parsed: { success?: boolean; error?: string } = {};
      let jsonInvalid = false;
      if (raw.trim()) {
        try {
          parsed = JSON.parse(raw) as typeof parsed;
        } catch {
          jsonInvalid = true;
        }
      }

      const apiError =
        typeof parsed.error === 'string' && parsed.error.trim()
          ? parsed.error.trim().slice(0, 280)
          : null;

      if (!res.ok || parsed.success !== true) {
        setSummerCampStatus('error');
        const kind = res.status === 400 ? 'invalid_form' : 'server';
        setSummerCampErrorKind(kind);
        if (jsonInvalid && raw.trim()) {
          const html = raw.trimStart().startsWith('<');
          setSummerCampErrorDetail(
            html && process.env.NODE_ENV === 'development'
              ? 'Server returned an error page instead of JSON — check the terminal running next dev.'
              : apiError
          );
          if (process.env.NODE_ENV === 'development' && html) {
            console.error('[summer camp summercamp] Non-JSON error response (first 200 chars):', raw.slice(0, 200));
          }
        } else {
          setSummerCampErrorDetail(apiError);
        }
        return;
      }
      if (isWaitlist) {
        trackGenerateLead('summer_waitlist', {
          form_name: 'summer_2027_waitlist',
          camp_interest: summerCampInterest,
          grade: summerCampChildGrade,
        });
        setWaitlistSubmitted(true);
        setSummerCampChildGrade('');
        setSummerCampInterest('');
        setSummerCampEmail('');
        setSummerCampParentName('');
        setSummerCampPhone('');
        setSummerCampStatus('idle');
        return;
      }
      try {
        window.localStorage.setItem(SUMMERCAMP_SUBMITTED_KEY, 'true');
      } catch {
        // storage blocked
      }
      void import('@/lib/meta-pixel').then(({ trackSummerCampGuideLead }) =>
        trackSummerCampGuideLead(summerCampInterest, summerCampChildGrade, {
          em: emailTrim,
          fn: summerCampParentName.trim(),
          ...(phoneTrim ? { ph: phoneTrim } : {}),
        })
      );
      trackGenerateLead('summer_camp_guide', {
        form_name: 'summer_camp_guide',
        camp_interest: summerCampInterest,
        grade: summerCampChildGrade,
      });
      const qs = new URLSearchParams({
        interest: summerCampInterest,
        grade: summerCampChildGrade,
      });
      router.push(
        `${createLocaleUrl('/camps/summer/guide-success', locale)}?${qs.toString()}`
      );
      setSummerCampChildGrade('');
      setSummerCampInterest('');
      setSummerCampEmail('');
      setSummerCampParentName('');
      setSummerCampPhone('');
      setSummerCampStatus('idle');
    } catch (err) {
      setSummerCampStatus('error');
      setSummerCampErrorKind('server');
      setSummerCampErrorDetail(
        process.env.NODE_ENV === 'development' && err instanceof Error ? err.message : null
      );
    }
  };

  useEffect(() => {
    // English data is already hydrated from the static bundle — no fetch needed.
    if (locale === 'en') {
      const p = filterSummerCampHubPrograms(DEFAULT_CAMP_DATA.programs);
      const isMobileViewport = typeof window !== 'undefined' && window.innerWidth <= 768;
      setSelectedProgram((prev) => {
        const mapped = prev ? p.find((x) => x.id === prev.id) : undefined;
        if (isMobileViewport) return mapped ?? null;
        return mapped ?? p[0] ?? null;
      });
      return;
    }
    let cancelled = false;
    const load = async () => {
      setProgramsLoading(true);
      try {
        const { programs: p, olympiadTierConfigs: o } = await fetchSummerCampData(locale);
        if (!cancelled) {
          setPrograms(p);
          setOlympiadTierConfigs(o);
          const hub = filterSummerCampHubPrograms(p);
          const isMobileViewport =
            typeof window !== 'undefined' && window.innerWidth <= 768;
          setSelectedProgram((prev) => {
            const mapped = prev ? hub.find((x) => x.id === prev.id) : undefined;
            if (isMobileViewport) return mapped ?? null;
            return mapped ?? hub[0] ?? null;
          });
        }
      } catch {
        if (!cancelled) {
          setPrograms([]);
          setOlympiadTierConfigs([]);
          setSelectedProgram(null);
        }
      } finally {
        if (!cancelled) setProgramsLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [locale]); // eslint-disable-line react-hooks/exhaustive-deps

  // Warm the slots/cart chunk before first interaction (same module as SlotsPanel).
  // Phones: defer longer so hero + program thumbnails finish first (mobile Lighthouse / LCP).
  useEffect(() => {
    if (programsLoading) return;
    let cancelled = false;
    const narrow =
      typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches;
    const cancelIdle = scheduleIdleTask(() => {
      if (!cancelled) void import('@/components/camps/SummerCampUI');
    }, narrow ? 5200 : 2800);
    return () => {
      cancelled = true;
      cancelIdle();
    };
  }, [programsLoading]);

  const filteredPrograms = useMemo(() => {
    if (programTrackFilter === 'all') return hubPrograms;
    if (programTrackFilter === 'fullDay') {
      return hubPrograms.filter((p) => p.category === 'Full Day Camps');
    }
    return hubPrograms.filter((p) => getSummerCampProgramTrack(p.id) === programTrackFilter);
  }, [hubPrograms, programTrackFilter]);

  const fullDayCampCount = useMemo(
    () => hubPrograms.filter((p) => p.category === 'Full Day Camps').length,
    [hubPrograms]
  );

  const programTrackOrder = useMemo(() => {
    const present = new Set<SummerCampProgramTrack>();
    for (const p of hubPrograms) {
      const tr = getSummerCampProgramTrack(p.id);
      if (tr) present.add(tr);
    }
    return SUMMER_CAMP_PROGRAM_TRACK_ORDER.filter((tr) => present.has(tr));
  }, [hubPrograms]);

  const scrollToSlots = useCallback(() => {
    slotsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  useEffect(() => {
    if (programsLoading || hubPrograms.length === 0) return;
    const isMobile = typeof window !== 'undefined' && window.innerWidth <= 768;
    const list =
      programTrackFilter === 'all'
        ? hubPrograms
        : programTrackFilter === 'fullDay'
          ? hubPrograms.filter((p) => p.category === 'Full Day Camps')
          : hubPrograms.filter((p) => getSummerCampProgramTrack(p.id) === programTrackFilter);
    const ordered = orderProgramsBySummerCampTrack(list);
    setSelectedProgram((prev) => {
      if (prev && ordered.some((p) => p.id === prev.id)) return prev;
      // Mobile: no auto-select when changing filter (stay unselected until user taps Enroll).
      if (isMobile) return null;
      return ordered[0] ?? null;
    });
  }, [hubPrograms, programsLoading, programTrackFilter]);

  useEffect(() => {
    let lastWide = typeof window !== 'undefined' && window.innerWidth >= 1024;
    const handleResize = () => {
      const wide = window.innerWidth >= 1024;
      // Only react when crossing the desktop/tablet boundary — avoids scroll jank on every resize tick.
      if (lastWide && !wide && selectedProgram) {
        document.getElementById('slots-panel')?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }
      lastWide = wide;
    };
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, [selectedProgram]);

  useEffect(() => {
    setFaqMount(false);
  }, [locale]);

  useEffect(() => {
    if (faqMount) return;
    const el = faqSentinelRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setFaqMount(true);
        }
      },
      { rootMargin: '320px 0px', threshold: 0 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [locale, faqMount]);

  useEffect(() => {
    const onScroll = () => {
      if (typeof window === 'undefined') return;
      setShowStickyCta(window.scrollY > 360);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const panel = document.getElementById('slots-panel');
    if (!panel) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (window.innerWidth > 768) {
          setEnrollmentPanelInView(false);
          return;
        }
        setEnrollmentPanelInView(entry.isIntersecting);
      },
      { threshold: 0.08, rootMargin: '0px 0px -80px 0px' },
    );
    observer.observe(panel);

    const onResize = () => {
      if (window.innerWidth > 768) setEnrollmentPanelInView(false);
    };
    window.addEventListener('resize', onResize);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, [selectedProgram]);

  const showBottomStickyBar = showStickyCta && !enrollmentPanelInView;

  /**
   * Deep links #lead-capture / #summercamp open the lead modal.
   * In dev, Strict Mode can flip Radix Dialog closed without a real user dismiss; the follow-up
   * effect re-opens while `guideModalUserDismissedRef` is false. Intentional closes set the ref
   * (overlay/X, or “Explore program” navigation) so we do not fight the user.
   */
  useLayoutEffect(() => {
    const syncFromHash = () => {
      const h = window.location.hash;
      if (h === '#lead-capture' || h === '#summercamp') {
        guideModalUserDismissedRef.current = false;
        setLeadMode('guide');
        markGuideModalOpenIntent();
        setGuideModalOpen(true);
      }
    };
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, [markGuideModalOpenIntent]);

  useEffect(() => {
    if (guideModalUserDismissedRef.current) return;
    const h = typeof window !== 'undefined' ? window.location.hash : '';
    if (!guideModalOpen && (h === '#lead-capture' || h === '#summercamp')) {
      markGuideModalOpenIntent();
      setGuideModalOpen(true);
    }
  }, [guideModalOpen, markGuideModalOpenIntent]);

  return (
    <div
      className={cn(
        'min-h-screen bg-background font-sans selection:bg-[#1F396D]/20 selection:text-[#1F396D]',
        showBottomStickyBar
          ? 'max-[768px]:pb-[calc(9rem+env(safe-area-inset-bottom,0px))] md:pb-24'
          : 'max-[768px]:pb-[60px]',
      )}
    >
      <main>
        {/* Hero: compact height so slots grid peeks; mobile keeps primary CTA above the fold */}
        <section
          className="relative isolate w-full min-h-[min(48svh,17rem)] max-h-[600px] overflow-hidden md:min-h-[min(40vh,22rem)]"
          aria-label="Summer camp hero"
        >
          <div className="absolute inset-0 z-0">
            <Image
              src="/assets/camps/summer-camp-banner.webp"
              alt="Students in coding, robotics, and math summer programs at GrowWise, Dublin, California"
              fill
              priority
              fetchPriority="high"
              decoding="async"
              quality={70}
              sizes="(max-width: 768px) 100vw, min(1100px, 85vw)"
              className="object-cover object-center select-none"
              draggable={false}
            />
            <div className="absolute inset-0 z-[1] bg-[rgba(0,0,0,0.6)]" aria-hidden />
          </div>
          <div
            className={cn(
              'relative z-10 mx-auto flex w-full max-w-[1100px] flex-col justify-center text-left',
              'px-5 py-8 sm:px-8 md:px-12 md:py-14 lg:px-16 lg:py-16'
            )}
          >
            {seasonEnded ? (
              <p className="mb-2 inline-flex w-fit rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white ring-1 ring-white/40">
                {SC_ENDED.heroBadge}
              </p>
            ) : null}
            <h1 className="font-heading max-w-[700px] text-[1.5rem] font-bold leading-[1.15] text-white sm:text-[1.75rem] md:text-[2.25rem] lg:text-[2.625rem]">
              {SUMMER_CAMP_HERO_EN.h1}
            </h1>
            <p className="mt-2 max-w-[650px] text-base leading-snug text-zinc-100 sm:mt-2.5 md:text-lg md:leading-snug">
              {seasonEnded ? SC_ENDED.heroSubhead : SUMMER_CAMP_HERO_EN.subhead}
            </p>
            <p className="mt-2 max-w-[650px] text-base leading-snug text-zinc-100 sm:mt-2.5 md:text-lg md:leading-snug">
              {seasonEnded ? SC_ENDED.heroSubheadDetail : SUMMER_CAMP_HERO_EN.subheadDetail}
            </p>
            <div className="mt-4 flex w-full max-w-2xl flex-col gap-2.5 sm:mt-5 sm:flex-row sm:items-stretch sm:gap-3 md:gap-4">
              <Link
                href={seasonEnded ? nextDatesHref : '#slots-section'}
                onClick={seasonEnded ? openWaitlistModal : undefined}
                className="inline-flex min-h-[44px] w-full min-w-0 flex-1 items-center justify-center rounded-lg bg-[#1F396D] px-4 py-3 text-center text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#183056] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F396D] focus-visible:ring-offset-2 sm:min-h-[48px] sm:px-6 sm:py-3 sm:text-base"
              >
                {seasonEnded ? SC_ENDED.nextDatesCta : SUMMER_CAMP_HERO_EN.primaryCta}
              </Link>
              {seasonEnded ? null : (
              <a
                href={SUMMER_CAMP_HERO_EN.brochurePdf}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] w-full min-w-0 flex-1 items-center justify-center rounded-lg border border-white bg-white px-4 py-3 text-center text-xs font-medium leading-snug text-[#F16112] shadow-sm transition-colors hover:bg-[#FFF4ED] hover:text-[#d54f0a] sm:min-h-[48px] sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F16112] focus-visible:ring-offset-2"
                aria-label={`${SUMMER_CAMP_HERO_EN.secondaryCta.trim()} — ${SUMMER_CAMP_HERO_EN.downloadBrochure}`}
              >
                {SUMMER_CAMP_HERO_EN.secondaryCta}
              </a>
              )}
            </div>
          </div>
        </section>

        {/* Programs & Slots Section */}
        <section
          id="slots-section"
          ref={slotsSectionRef}
          className="py-20 relative border-y border-slate-100 overflow-visible"
          style={{
            background:
              'linear-gradient(135deg, #dbeafe 0%, #eff6ff 30%, #fff7ed 70%, #fed7aa 100%)',
          }}
        >
          {/* Subtle radial accents — overflow is clipped by the section's clip-path wrapper below */}
          {/* Large blur-3xl orbs are expensive on mobile GPUs — desktop only */}
          <div
            className="absolute inset-0 pointer-events-none overflow-clip max-[768px]:overflow-visible hidden md:block"
            style={{ zIndex: 0 }}
            aria-hidden="true"
          >
            <div className="absolute top-0 left-0 w-[45%] h-[50%] rounded-full blur-3xl opacity-30 bg-[#1F396D]/20" />
            <div className="absolute bottom-0 right-0 w-[45%] h-[50%] rounded-full blur-3xl opacity-30 bg-orange-400/20" />
          </div>

          <div className="container mx-auto px-4 md:px-6" style={{ position: 'relative', zIndex: 1 }}>
            {programsLoading ? (
              <>
                <div className="mb-10 animate-pulse space-y-4" aria-busy="true" aria-label="Loading programs">
                  <div className="h-10 bg-slate-200 rounded w-48" />
                  <div className="h-6 bg-slate-100 rounded w-72" />
                </div>
                <div className="grid lg:grid-cols-12 gap-8 items-start">
                  <div className="lg:col-span-7 space-y-4 animate-pulse">
                    <div className="grid grid-cols-2 gap-3">
                      {[1, 2, 3, 4, 5, 6].map((i) => (
                        <div key={i} className="h-48 bg-slate-100 rounded-xl" />
                      ))}
                    </div>
                  </div>
                  <div
                    className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white/80 p-6 animate-pulse min-h-[320px]"
                    aria-hidden
                  />
                </div>
              </>
            ) : (
              <>
                <div className="mb-10">
                  {/* Desktop filter bar (≥769px) */}
                  <div
                    className="flex flex-wrap"
                    style={{
                      gap: 12,
                      padding: '16px 0 20px',
                      borderBottom: '1px solid rgba(0,0,0,0.08)',
                      marginBottom: 24,
                    }}
                    role="group"
                    aria-label={t('filter.ariaLabel')}
                  >
                    <button
                      type="button"
                      onClick={() => setProgramTrackFilter('all')}
                      className="cursor-pointer rounded-[20px] px-[18px] py-2 text-sm font-medium"
                      style={
                        programTrackFilter === 'all'
                          ? {
                              background: '#146c43',
                              border: '1px solid #146c43',
                              color: 'white',
                            }
                          : {
                              background: 'white',
                              border: '1px solid #d0d5dd',
                              color: '#344054',
                            }
                      }
                    >
                      {t('filter.allCamps')} {hubPrograms.length}
                    </button>
                    {programTrackOrder.map((track) => {
                      const count = hubPrograms.filter((p) => getSummerCampProgramTrack(p.id) === track).length;
                      const label =
                        track === 'aiGameDev'
                          ? t('filter.trackAiGameDev')
                          : t('filter.trackCreativeWriting');
                      return (
                        <button
                          key={track}
                          type="button"
                          onClick={() => setProgramTrackFilter(track)}
                          className="cursor-pointer rounded-[20px] px-[18px] py-2 text-sm font-medium"
                          style={
                            programTrackFilter === track
                              ? {
                                  background: '#146c43',
                                  border: '1px solid #146c43',
                                  color: 'white',
                                }
                              : {
                                  background: 'white',
                                  border: '1px solid #d0d5dd',
                                  color: '#344054',
                                }
                          }
                        >
                          {label} {count}
                        </button>
                      );
                    })}
                    {fullDayCampCount > 0 ? (
                      <button
                        type="button"
                        onClick={() => setProgramTrackFilter('fullDay')}
                        className="cursor-pointer rounded-[20px] px-[18px] py-2 text-sm font-medium"
                        style={
                          programTrackFilter === 'fullDay'
                            ? {
                                background: '#146c43',
                                border: '1px solid #146c43',
                                color: 'white',
                              }
                            : {
                                background: 'white',
                                border: '1px solid #d0d5dd',
                                color: '#344054',
                              }
                        }
                      >
                        {t('filter.fullDayCamps')} {fullDayCampCount}
                      </button>
                    ) : null}
                  </div>

                  <h2 className="font-heading font-black text-3xl text-slate-900 mb-2 uppercase tracking-tight">
                    {seasonEnded ? SC_ENDED.bookingSectionTitle : SC.bookingSectionTitle}
                  </h2>
                  <p className="text-slate-500 text-sm font-medium">
                    {seasonEnded ? SC_ENDED.bookingSectionSub : SC.bookingSectionSub}
                  </p>
                </div>

                <div className="grid lg:grid-cols-12 gap-8 items-start relative">
                  <div className="lg:col-span-7">
                    <ProgramList
                      programs={filteredPrograms}
                      onSelectProgram={handleSelectProgram}
                      selectedProgramId={selectedProgram?.id ?? null}
                      seasonEnded={seasonEnded}
                    />
                  </div>

                  {/* Right column aligns with program cards; sticks while scrolling cards */}
                  <div
                    className={cn(
                      'min-w-0 lg:col-span-5 max-[768px]:min-h-0',
                      'lg:sticky lg:top-[120px] lg:z-10 lg:max-h-[calc(100vh-120px)] lg:overflow-y-auto lg:w-full lg:self-start',
                    )}
                  >
                    {selectedProgram ? (
                      <SlotsPanel
                        program={selectedProgram}
                        programs={filteredPrograms}
                        selectedProgramId={selectedProgram.id}
                        onSelectProgram={handleSelectProgram}
                        olympiadTierConfigs={olympiadTierConfigs}
                        seasonEnded={seasonEnded}
                        nextDatesHref={nextDatesHref}
                        onNextDatesClick={openWaitlistModal}
                      />
                    ) : (
                      <div className="min-[769px]:hidden">
                        <SummerCampEmptySlotsPanel />
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-6 min-[769px]:hidden">
                  <SummerCampParentsKnowStrip />
                </div>
              </>
            )}
          </div>
        </section>

        {/* Local intent guide: helps families choose the right Dublin summer camp path */}
        <section className="border-b border-slate-200 bg-white py-12 md:py-16" aria-labelledby="summer-camp-dublin-guide-heading">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <h2 id="summer-camp-dublin-guide-heading" className="font-heading text-2xl font-bold text-[#1F396D] md:text-3xl">
              How to choose a summer camp in Dublin, CA
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-700 md:text-lg">
              The best summer camp for your child depends on the goal. Some students need a creative STEAM project,
              some need a math or reading reset before August, and some need a full-day schedule that keeps them
              active while still building skills.
            </p>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                <h3 className="font-heading text-lg font-bold text-slate-900">For academic readiness</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">
                  Choose reading, writing, math foundations, or IM1/IM2 readiness if your child needs
                  a stronger start before the new school year.
                </p>
                <Link
                  href={publicPath('/camps/academic-summer-programs-dublin-ca', locale)}
                  className="mt-3 inline-flex font-semibold text-[#1F396D] underline hover:text-[#F16112]"
                >
                  See academic summer programs
                </Link>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                <h3 className="font-heading text-lg font-bold text-slate-900">For coding and STEAM</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">
                  Choose robotics, AI, game development, or Python-style projects if your child wants hands-on
                  building with a coach instead of passive screen time.
                </p>
                <Link
                  href={publicPath('/steam/game-development', locale)}
                  className="mt-3 inline-flex font-semibold text-[#1F396D] underline hover:text-[#F16112]"
                >
                  Explore game development
                </Link>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                <h3 className="font-heading text-lg font-bold text-slate-900">For local Dublin families</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">
                  GrowWise summer camps run at our Dublin center for families from Dublin, Pleasanton, San Ramon,
                  Livermore, and nearby Tri-Valley communities.
                </p>
                <Link
                  href={publicPath('/dublin-ca', locale)}
                  className="mt-3 inline-flex font-semibold text-[#1F396D] underline hover:text-[#F16112]"
                >
                  View the Dublin center
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Conversion after program cards: reserve vs camp guide */}
        <section className="border-b border-slate-200 bg-white py-14 md:py-20" aria-labelledby="final-cta-heading">
          <div className="mx-auto max-w-[1100px] px-10 text-center md:px-12">
            <h2 id="final-cta-heading" className="font-heading text-2xl font-bold text-slate-900 md:text-4xl">
              {SC.finalHeading}
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm font-medium text-slate-700 md:text-base">
              {seasonEnded ? SC_ENDED.finalSubtext : SC.finalSubtext}
            </p>
            <div className="mx-auto mt-8 flex w-full max-w-md flex-col gap-3 sm:max-w-lg">
              {seasonEnded ? (
                <Link
                  href={nextDatesHref}
                  onClick={openWaitlistModal}
                  className="inline-flex min-h-[48px] w-full items-center justify-center rounded-lg bg-[#1F396D] px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#183056] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F396D] focus-visible:ring-offset-2 md:text-base"
                >
                  {SC_ENDED.nextDatesCta}
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={scrollToSlots}
                  className="inline-flex min-h-[48px] w-full items-center justify-center rounded-lg bg-[#1F396D] px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#183056] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F396D] focus-visible:ring-offset-2 md:text-base"
                >
                  {SC.finalReserveCta}
                </button>
              )}
              {seasonEnded ? null : (
              <button
                type="button"
                onClick={openGuideModal}
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#F16112] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#d54f0a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F16112] focus-visible:ring-offset-2"
              >
                {SC.finalGuidePdfCta}
              </button>
              )}
            </div>
          </div>
        </section>

        {/* Trust — static copy from en.json (before FAQ) */}
        <SummerCampTrustBlock
          heading={SC.trustBlockHeading}
          googleRatingLine={SC.trustGoogleRatingLine}
          reviews={SC.trustReviews}
          proofStrip={SC.trustProofStrip}
          bullets={SC.trustBullets}
          projectsCta={SC.trustProjectsCta}
          projectsCtaHref={SC.trustProjectsUrl}
        />

        <FeaturedCampGuidesSection locale={locale} />

        {/* Sentinel: FAQ accordion chunk + Radix load only when near viewport */}
        <div ref={faqSentinelRef} className="h-px w-full shrink-0" aria-hidden />
        {faqMount ? (
          <SummerCampPageFaq faqs={faqs} loading={false} />
        ) : null}

        {/* Summer learning loss context */}
        <section className="py-14 px-4 bg-white border-t border-slate-200">
          <div className="max-w-4xl mx-auto">
            <p className="text-slate-700 leading-relaxed mb-4">
              Research shows students lose months of academic progress each summer. The earlier your child starts a structured program, the less ground they lose.{' '}
              <Link
                href={publicPath('/resources/summer-slide-dublin-ca', locale)}
                className="font-semibold text-[#1F396D] underline hover:text-[#F16112]"
              >
                Learn more about the summer slide
              </Link>
              {' '}— and how our programs prevent it.
            </p>
          </div>
        </section>

        {/* Year-round programs — internal linking */}
        <section className="py-14 px-4 bg-slate-50 border-t border-slate-200">
          <div className="max-w-4xl mx-auto">
            <h3 className="text-xl sm:text-2xl font-bold text-[#1F396D] mb-3">
              Keep the momentum going after summer
            </h3>
            <p className="text-gray-600 mb-6">
              Summer camps run June–August. For year-round support, GrowWise offers
              small-group tutoring and test prep throughout the school year.
            </p>
            <ul className="space-y-3 mb-6">
              <li className="flex items-start gap-2">
                <span className="text-[#F16112] font-bold mt-0.5">→</span>
                <span>
                  <Link
                    href={publicPath('/academic/math', locale)}
                    className="font-semibold text-[#1F396D] underline hover:text-[#F16112]"
                  >
                    Grades 3–12 Math Tutoring
                  </Link>
                  {' '}— Grades 3–12, ongoing enrollment
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#F16112] font-bold mt-0.5">→</span>
                <span>
                  <Link
                    href={publicPath('/courses/sat-prep', locale)}
                    className="font-semibold text-[#1F396D] underline hover:text-[#F16112]"
                  >
                    SAT Prep Tutoring
                  </Link>
                  {' '}— Start 3–6 months before test date
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#F16112] font-bold mt-0.5">→</span>
                <span>
                  <Link
                    href={publicPath('/academic/math/high-school', locale)}
                    className="font-semibold text-[#1F396D] underline hover:text-[#F16112]"
                  >
                    High School Math Tutoring
                  </Link>
                  {' '}— Algebra through AP
                </span>
              </li>
            </ul>
            <p className="text-gray-600">
              <Link
                href={publicPath('/book-assessment', locale)}
                className="font-semibold text-[#1F396D] underline hover:text-[#F16112]"
              >
                Request a free assessment
              </Link>
              {' '}to find the right program.
            </p>
          </div>
        </section>
      </main>

      <SummerCampGuideLeadDialog
        open={guideModalOpen}
        onOpenChange={handleGuideModalOpenChange}
        copy={
          leadMode === 'waitlist'
            ? {
                guideModalTitle: SC_ENDED.waitlistModalTitle,
                guideModalSubtitle: SC_ENDED.waitlistModalSubtitle,
                parentNameLabel: SC.parentNameLabel,
                parentNamePlaceholder: SC.parentNamePlaceholder,
                guideSubmitCta: SC_ENDED.waitlistSubmitCta,
                successTitle: SC_ENDED.waitlistSuccessTitle,
                successBody: SC_ENDED.waitlistSuccessBody,
                successCloseCta: SC_ENDED.waitlistSuccessClose,
              }
            : {
                guideModalTitle: SC.guideModalTitle,
                guideModalSubtitle: SC.guideModalSubtitle,
                parentNameLabel: SC.parentNameLabel,
                parentNamePlaceholder: SC.parentNamePlaceholder,
                guideSubmitCta: SC.guideSubmitCta,
              }
        }
        submitted={leadMode === 'waitlist' && waitlistSubmitted}
        formAriaLabel={t('guideForm.ariaLabel')}
        summerCampSelectClassName={summerCampSelectClass}
        parentName={summerCampParentName}
        email={summerCampEmail}
        phone={summerCampPhone}
        childGrade={summerCampChildGrade}
        campInterest={summerCampInterest}
        status={summerCampStatus}
        errorKind={summerCampErrorKind}
        errorDetail={summerCampErrorDetail}
        onParentNameChange={(v) => {
          setSummerCampParentName(v);
          clearSummerCampError();
        }}
        onEmailChange={(v) => {
          setSummerCampEmail(v);
          clearSummerCampError();
        }}
        onPhoneChange={(v) => {
          setSummerCampPhone(v);
          clearSummerCampError();
        }}
        onChildGradeChange={(v) => {
          setSummerCampChildGrade(v);
          clearSummerCampError();
        }}
        onCampInterestChange={(v) => {
          setSummerCampInterest(v);
          clearSummerCampError();
        }}
        onSubmit={handleSummerCampFormSubmit}
      />

      {/* Sticky conversion bar — reserve vs guide (hidden while guide modal is open) */}
      {showBottomStickyBar && !guideModalOpen ? (
        <div className="fixed bottom-0 left-0 right-0 z-[100] border-t border-slate-200/80 bg-white/95 p-3 shadow-[0_-4px_24px_rgba(0,0,0,0.08)] backdrop-blur-sm md:px-6">
          <div className="mx-auto flex max-w-[1100px] flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:justify-end sm:gap-3">
            {seasonEnded ? (
              <Link
                href={nextDatesHref}
                onClick={openWaitlistModal}
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-lg bg-[#1F396D] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#183056] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F396D] focus-visible:ring-offset-2 sm:w-auto md:text-base"
              >
                {SC_ENDED.stickyCta}
              </Link>
            ) : (
              <button
                type="button"
                onClick={scrollToSlots}
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-lg bg-[#1F396D] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#183056] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F396D] focus-visible:ring-offset-2 sm:w-auto md:text-base"
              >
                {SC.finalReserveCta}
              </button>
            )}
            {seasonEnded ? null : (
            <button
              type="button"
              onClick={openGuideModal}
              className="inline-flex min-h-[48px] w-full items-center justify-center rounded-lg bg-[#F16112] px-4 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#d54f0a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F16112] focus-visible:ring-offset-2 sm:w-auto"
            >
              {SC.finalGuidePdfCta}
            </button>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
