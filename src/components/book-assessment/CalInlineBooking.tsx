'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  CAL_EMBED_SCRIPT_SRC,
  CAL_ORIGIN,
  FREE_ASSESSMENT_BOOKING_URL,
  FREE_ASSESSMENT_CAL_LINK,
} from '@/config/booking';

/** Cal.com namespace for this embed; keeps it apart from any other Cal.com embed. */
const CAL_NAMESPACE = 'gw-assessment';
const CAL_ELEMENT_ID = 'gw-cal-inline-assessment';
/** If the calendar has not drawn by then, offer the plain link more visibly. */
const SLOW_LOAD_MS = 12000;

type CalArgs = unknown[];

interface CalQueue {
  (...args: CalArgs): void;
  q: CalArgs[];
}

interface CalGlobal extends CalQueue {
  loaded?: boolean;
  ns: Record<string, CalQueue>;
}

type CalWindow = Window & { Cal?: CalGlobal };

/**
 * Typed version of Cal.com's official embed loader snippet. It queues calls
 * until https://app.cal.com/embed/embed.js loads and replays them.
 */
function ensureCal(w: CalWindow): CalGlobal {
  if (w.Cal) return w.Cal;
  const push = (api: CalQueue, args: CalArgs) => {
    api.q.push(args);
  };
  const cal = function (...args: CalArgs) {
    const self = w.Cal as CalGlobal;
    if (!self.loaded) {
      const script = w.document.createElement('script');
      script.src = CAL_EMBED_SCRIPT_SRC;
      script.async = true;
      w.document.head.appendChild(script);
      self.loaded = true;
    }
    if (args[0] === 'init') {
      const namespace = args[1];
      if (typeof namespace === 'string') {
        const api = function (...apiArgs: CalArgs) {
          push(api, apiArgs);
        } as CalQueue;
        api.q = [];
        self.ns[namespace] = self.ns[namespace] ?? api;
        push(self.ns[namespace], args);
        push(self, ['initNamespace', namespace]);
      } else {
        push(self, args);
      }
      return;
    }
    push(self, args);
  } as CalGlobal;
  cal.q = [];
  cal.ns = {};
  w.Cal = cal;
  return cal;
}

export interface CalInlineBookingProps {
  /** Prefilled on the Cal.com form so the parent does not type them again. */
  parentName: string;
  email: string;
  /** Sent as Cal.com booking metadata, so the booking shows what the form said. */
  grade?: string;
  subjectInterest?: string;
  /** Fires once, when Cal.com reports the booking is made. No Cal.com payload is passed on. */
  onBooked: () => void;
  /** Path for "I'll book later" (the thank-you page, pick-your-time state). */
  bookLaterHref: string;
}

/**
 * Inline Cal.com calendar for the free 40-minute assessment (GGW-57).
 * Name and email go into the embed config, not into any URL on our site.
 */
export default function CalInlineBooking({
  parentName,
  email,
  grade,
  subjectInterest,
  onBooked,
  bookLaterHref,
}: CalInlineBookingProps) {
  const startedRef = useRef(false);
  const bookedRef = useRef(false);
  const onBookedRef = useRef(onBooked);
  const [isSlow, setIsSlow] = useState(false);

  useEffect(() => {
    onBookedRef.current = onBooked;
  }, [onBooked]);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    const w = window as CalWindow;
    const cal = ensureCal(w);
    cal('init', CAL_NAMESPACE, { origin: CAL_ORIGIN });

    const api = (w.Cal as CalGlobal).ns[CAL_NAMESPACE];
    const config: Record<string, string> = {
      layout: 'month_view',
      name: parentName,
      email,
    };
    if (grade) config['metadata[grade]'] = grade;
    if (subjectInterest) config['metadata[subject]'] = subjectInterest;
    config['metadata[source]'] = 'book-assessment-form';

    api('inline', {
      elementOrSelector: `#${CAL_ELEMENT_ID}`,
      calLink: FREE_ASSESSMENT_CAL_LINK,
      config,
    });
    api('ui', {
      layout: 'month_view',
      hideEventTypeDetails: false,
      cssVarsPerTheme: { light: { 'cal-brand': '#F16112' }, dark: { 'cal-brand': '#F16112' } },
    });

    const handleBooked = () => {
      if (bookedRef.current) return;
      bookedRef.current = true;
      onBookedRef.current();
    };
    // Cal.com sends the newer event and, on some versions, the older one too.
    api('on', { action: 'bookingSuccessfulV2', callback: handleBooked });
    api('on', { action: 'bookingSuccessful', callback: handleBooked });

    const slowTimer = window.setTimeout(() => {
      const host = document.getElementById(CAL_ELEMENT_ID);
      if (!host || !host.querySelector('iframe')) setIsSlow(true);
    }, SLOW_LOAD_MS);
    return () => window.clearTimeout(slowTimer);
    // Run once: the calendar keeps the details it was started with.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div data-testid="assessment-booking-step" className="space-y-4">
      <div className="rounded-2xl border border-[#F16112]/20 bg-[#FFF7ED] px-4 py-3">
        <p className="text-xs font-black uppercase tracking-[0.14em] text-[#C45A1A]">
          Your details are saved
        </p>
        <h2 className="mt-1 text-lg font-bold text-[#1F396D] sm:text-xl">
          One last step: pick your time
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-slate-600">
          Choose a time for your free 40-minute assessment. Your name and email are already filled in.
        </p>
      </div>

      <div
        id={CAL_ELEMENT_ID}
        className="min-h-[560px] w-full overflow-auto rounded-2xl border border-slate-200 bg-white"
        aria-label="Assessment booking calendar"
      />

      {isSlow ? (
        <p role="status" className="text-center text-sm text-slate-700">
          The calendar is taking a while to load.{' '}
          <a href={FREE_ASSESSMENT_BOOKING_URL} className="font-semibold text-[#1F396D] underline">
            Open the booking calendar
          </a>
        </p>
      ) : (
        <p className="text-center text-xs text-slate-500">
          Calendar not showing?{' '}
          <a href={FREE_ASSESSMENT_BOOKING_URL} className="font-semibold text-[#1F396D] underline">
            Open it here
          </a>
        </p>
      )}

      <p className="text-center">
        <Link href={bookLaterHref} className="text-sm font-semibold text-slate-600 underline hover:text-slate-800">
          I&apos;ll book later
        </Link>
      </p>
    </div>
  );
}
