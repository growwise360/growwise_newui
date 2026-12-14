'use client'

import * as Tabs from '@radix-ui/react-tabs'
import Link from 'next/link'
import { useLocale } from 'next-intl'
import { ONLINE_CATALOG_CONFIG, formatOnlinePrice, type GradeBandId } from '@/config/online-pricing'
import { LANE_PACKAGE_LABELS, TRIAL_PACKAGE_LABEL, pricingInquiryHref, termTotal } from '@/components/pricing/onlinePricingDisplay'

export function OnlinePricingTabs() {
  const locale = useLocale()

  return (
    <Tabs.Root defaultValue="elementary" className="mt-8">
      <Tabs.List aria-label="Choose a grade band" className="flex flex-wrap gap-2 border-b border-slate-200">
        {ONLINE_CATALOG_CONFIG.bands.map((band) => (
          <Tabs.Trigger
            key={band.id}
            value={band.id}
            className="rounded-t-lg px-4 py-3 font-semibold text-slate-700 outline-none data-[state=active]:bg-[#1F396D] data-[state=active]:text-white focus-visible:ring-2 focus-visible:ring-orange-600"
          >
            {band.label}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {ONLINE_CATALOG_CONFIG.bands.map((band) => (
        <Tabs.Content key={band.id} value={band.id} className="pt-6 focus-visible:outline-none">
          <p className="font-semibold text-slate-700">{band.grades} · {band.subjects.join(' · ')}</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <TrialCard amount={band.trial} href={pricingInquiryHref(locale, band.id, TRIAL_PACKAGE_LABEL)} />
            <RecurringPlanCard title={LANE_PACKAGE_LABELS.core} bandId={band.id} monthly={band.core} href={pricingInquiryHref(locale, band.id, LANE_PACKAGE_LABELS.core)} />
            {band.advanced ? (
              <RecurringPlanCard title={LANE_PACKAGE_LABELS.advanced} bandId={band.id} monthly={band.advanced} href={pricingInquiryHref(locale, band.id, LANE_PACKAGE_LABELS.advanced)} />
            ) : null}
          </div>
          {band.advanced ? null : (
            <p className="mt-4 text-sm text-slate-600" data-testid="advanced-pathway-note">Advanced pathways start in middle school.</p>
          )}
          <ul className="mt-5 flex flex-wrap gap-2" aria-label={`${band.label} subjects`}>
            {band.subjects.map((subject) => <li key={subject} className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-[#1F396D]">{subject}</li>)}
          </ul>
        </Tabs.Content>
      ))}
    </Tabs.Root>
  )
}

interface TrialCardProps {
  amount: number
  href: string
}

function TrialCard({ amount, href }: TrialCardProps) {
  return (
    <article className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm" data-plan-kind="one-time">
      <h3 className="text-xl font-bold text-[#1F396D]">Four-week trial</h3>
      <p className="mt-4 text-3xl font-black text-[#1F396D]">{formatOnlinePrice(amount)}<span className="text-base font-medium text-slate-600"> one-time</span></p>
      <p className="mt-2 text-sm leading-6 text-slate-600">Four weeks · single payment · once per student and subject</p>
      <p className="mt-3 text-sm text-slate-600">{ONLINE_CATALOG_CONFIG.weeklyClassMinutes}-minute weekly live class. Placement and available schedule are confirmed by a teacher.</p>
      <PlanCta href={href} />
    </article>
  )
}

interface RecurringPlanCardProps {
  title: string
  bandId: GradeBandId
  monthly: number
  href: string
}

function RecurringPlanCard({ title, bandId, monthly, href }: RecurringPlanCardProps) {
  const months = ONLINE_CATALOG_CONFIG.termMonths
  return (
    <article className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm" data-plan-kind="recurring" data-band={bandId}>
      <h3 className="text-xl font-bold text-[#1F396D]">{title}</h3>
      <p className="mt-4 text-3xl font-black text-[#1F396D]">{formatOnlinePrice(monthly)}<span className="text-base font-medium text-slate-600"> / month per subject</span></p>
      <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
        <div className="rounded-lg bg-slate-50 p-2">
          <dt className="text-slate-600">Term length</dt>
          <dd className="font-semibold text-[#1F396D]">{months} months</dd>
        </div>
        <div className="rounded-lg bg-slate-50 p-2">
          <dt className="text-slate-600">Term total</dt>
          <dd className="font-semibold text-[#1F396D]" data-testid="term-total">{formatOnlinePrice(termTotal(monthly))}</dd>
        </div>
      </dl>
      <p className="mt-2 text-xs text-slate-500">{months} × {formatOnlinePrice(monthly)} per subject</p>
      <p className="mt-3 text-sm text-slate-600">{ONLINE_CATALOG_CONFIG.weeklyClassMinutes}-minute weekly live class. Placement and available schedule are confirmed by a teacher.</p>
      <PlanCta href={href} />
    </article>
  )
}

interface PlanCtaProps {
  href: string
}

/** `mt-auto` pins the button to the bottom so buttons line up across equal-height cards. */
function PlanCta({ href }: PlanCtaProps) {
  return (
    <div className="mt-auto pt-6">
      <Link className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-[#F16112] px-4 py-2 font-bold text-white hover:bg-[#d54f0a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F396D]" href={href}>
        Request a free assessment
      </Link>
    </div>
  )
}
