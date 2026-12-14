'use client'

import { useState, type ReactNode } from 'react'
import Link from 'next/link'
import { CalendarDays, CheckCircle2, ShieldCheck } from 'lucide-react'
import { OMNIX360_SECTION_ID, Omnix360Section } from '@/components/pricing/Omnix360Section'
import {
  CLASS_FORMATS,
  CLASS_LEVELS,
  CLASS_SUBJECTS,
  DEFAULT_PAYMENT_PLAN,
  ENROLLMENT_FEE,
  GRADE_BANDS,
  HOMEWORK_SUPPORT_SESSIONS_PER_MONTH,
  ONE_ON_ONE_SESSION_VALUE,
  PAYMENT_PLANS,
  SECOND_PAYMENT_DAY,
  classSchedule,
  formatUsd,
  monthlyPrice,
  paymentPlan,
  planTotals,
  type ClassFormat,
  type ClassLevel,
  type ClassSubject,
  type GradeBand,
  type PaymentPlanId,
} from '@/config/class-prices'
import { publicPath } from '@/lib/publicPath'

export interface PricingCalculatorProps {
  locale: string
  initialFormat: ClassFormat
  /** Preselected from ?band= (e.g. links in the assessment email). Default: middle. */
  initialBand?: GradeBand
  /** Preselected from ?subject=. Default: math. */
  initialSubject?: ClassSubject
  /** Rendered between the value stack and the closing call to action (server-rendered reviews). */
  reviews?: ReactNode
}

interface OptionGroupProps<T extends string> {
  label: string
  options: ReadonlyArray<{ id: T; label: string }>
  value: T
  onChange: (id: T) => void
  isDisabled?: (id: T) => boolean
  note?: string
}

function OptionGroup<T extends string>({ label, options, value, onChange, isDisabled, note }: OptionGroupProps<T>) {
  const labelId = `pricing-${label.toLowerCase()}-label`
  return (
    <div className="flex flex-col gap-1.5">
      <span id={labelId} className="text-xs font-bold uppercase tracking-wider text-[#475569]">{label}</span>
      <div role="group" aria-labelledby={labelId} className="flex flex-wrap gap-2">
        {options.map((option) => {
          const selected = option.id === value
          const disabled = isDisabled?.(option.id) ?? false
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={selected}
              disabled={disabled}
              onClick={() => onChange(option.id)}
              className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F396D] ${
                selected
                  ? 'border-[#1F396D] bg-[#1F396D] text-white'
                  : 'border-[#CBD5E1] bg-white text-[#0F172A] hover:border-[#1F396D]'
              } ${disabled ? 'cursor-not-allowed opacity-40 hover:border-[#CBD5E1]' : ''}`}
            >
              {option.label}
            </button>
          )
        })}
      </div>
      {note ? <span className="text-xs text-[#475569]">{note}</span> : null}
    </div>
  )
}

function IncludedPill() {
  return <span className="shrink-0 rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-bold text-[#14532D]">Included</span>
}

interface StackRowProps {
  title: ReactNode
  detail: string
  value: ReactNode
  testId?: string
}

function StackRow({ title, detail, value, testId }: StackRowProps) {
  return (
    <li data-testid={testId} className="flex items-center justify-between gap-4 py-3">
      <div className="flex items-start gap-3">
        <CheckCircle2 aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-[#F7A26B]" />
        <div className="flex flex-col">
          <span className="text-base font-bold">{title}</span>
          <span className="text-sm text-slate-300">{detail}</span>
        </div>
      </div>
      {value}
    </li>
  )
}

function StackValue({ amount }: { amount: number }) {
  return <span className="shrink-0 text-base font-bold tabular-nums text-[#F7A26B]">{formatUsd(amount)}</span>
}

function oneOnOnePhrase(count: number): string {
  return `${count} one-on-one session${count === 1 ? '' : 's'}`
}

export function PricingCalculator({ locale, initialFormat, initialBand = 'middle', initialSubject = 'math', reviews }: PricingCalculatorProps) {
  const [format, setFormat] = useState<ClassFormat>(initialFormat)
  const [band, setBand] = useState<GradeBand>(initialBand)
  const [subject, setSubject] = useState<ClassSubject>(initialSubject)
  const [chosenLevel, setChosenLevel] = useState<ClassLevel>('core')
  const [planId, setPlanId] = useState<PaymentPlanId>(DEFAULT_PAYMENT_PLAN)

  const advancedOffered = monthlyPrice(subject, band, 'advanced') !== null
  const level: ClassLevel = advancedOffered ? chosenLevel : 'core'
  const monthly = monthlyPrice(subject, band, level) ?? 0
  const schedule = classSchedule(band, subject)
  const plan = paymentPlan(planId)
  const totals = planTotals(monthly, plan)

  const formatLabel = CLASS_FORMATS.find(({ id }) => id === format)?.label ?? ''
  const bandLabel = GRADE_BANDS.find(({ id }) => id === band)?.label ?? ''
  const subjectLabel = CLASS_SUBJECTS.find(({ id }) => id === subject)?.label ?? ''
  const levelLabel = CLASS_LEVELS.find(({ id }) => id === level)?.label ?? ''
  const summary = `${subjectLabel} · ${bandLabel} · ${levelLabel}`
  const otherFormat = format === 'in-person' ? 'same price online' : 'same price in person'
  const planTitle = plan.paidUpfront
    ? `Your ${plan.months}-month plan, paid upfront`
    : `Your ${plan.months}-month plan, in 2 payments`

  const assessmentHref = (() => {
    const params = new URLSearchParams({
      package: `${formatLabel} · ${summary} · ${plan.label}`,
      utm_source: 'pricing',
      utm_medium: 'website',
      utm_campaign: 'pricing_page',
    })
    return `${publicPath('/book-assessment', locale)}?${params.toString()}`
  })()

  return (
    <>
      {/* Class picker */}
      <section aria-label="Choose a class" className="rounded-2xl border border-[#CBD5E1] bg-white p-5 shadow-sm lg:p-6">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          <div className="flex flex-col gap-4 lg:col-span-7">
            <OptionGroup label="Format" options={CLASS_FORMATS} value={format} onChange={setFormat} />
            <OptionGroup label="Grade" options={GRADE_BANDS} value={band} onChange={setBand} />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <OptionGroup label="Subject" options={CLASS_SUBJECTS} value={subject} onChange={setSubject} />
              <OptionGroup
                label="Level"
                options={CLASS_LEVELS}
                value={level}
                onChange={setChosenLevel}
                isDisabled={(id) => id === 'advanced' && !advancedOffered}
                note={advancedOffered ? 'Level is set by the free assessment' : 'Advanced pathways start in middle school'}
              />
            </div>
          </div>

          <div aria-live="polite" data-testid="pricing-price-box" className="flex flex-col gap-2 rounded-xl border border-[#CBD5E1] bg-[#EEF2F8] p-5 lg:col-span-5 lg:p-6">
            <span className="text-sm font-semibold text-[#1F396D]">{summary}</span>
            <div className="flex items-baseline gap-1.5">
              <span data-testid="pricing-monthly" className="text-4xl font-extrabold tracking-tight text-[#1F396D] tabular-nums lg:text-5xl">{formatUsd(monthly)}</span>
              <span className="text-base font-medium text-[#475569]">/ month</span>
            </div>
            <p className="text-sm text-[#475569]">{schedule.text}</p>
          </div>
        </div>
      </section>

      {/* How to pay */}
      <section aria-labelledby="how-to-pay-title" className="flex flex-col gap-3">
        <h2 id="how-to-pay-title" className="text-lg font-bold text-[#1F396D]">How to pay</h2>
        <div className="grid grid-cols-1 items-stretch gap-3 md:grid-cols-2 lg:grid-cols-4">
          {PAYMENT_PLANS.map((option) => {
            const selected = option.id === planId
            const included = ENROLLMENT_FEE + option.oneOnOneSessions * ONE_ON_ONE_SESSION_VALUE
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setPlanId(option.id)}
                className={`flex h-full flex-col justify-between gap-2 rounded-xl bg-white p-4 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F396D] ${
                  selected ? 'border-2 border-[#B84A17] shadow-sm' : 'border border-[#CBD5E1] hover:border-[#1F396D]'
                }`}
              >
                <span className="flex items-start justify-between gap-2">
                  <span className="text-base font-bold text-[#1F396D]">{option.label}</span>
                  {option.id === '9-upfront' ? (
                    <span className="shrink-0 rounded-full bg-[#B84A17] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">Most included</span>
                  ) : null}
                </span>
                <span className="text-xs leading-relaxed text-[#475569]">
                  {option.paidUpfront
                    ? `${formatUsd(ENROLLMENT_FEE)} fee waived + ${oneOnOnePhrase(option.oneOnOneSessions)} · ${formatUsd(included)} included`
                    : `Half + ${formatUsd(ENROLLMENT_FEE)} enrollment fee today, second half ${SECOND_PAYMENT_DAY} days later · no one-on-one sessions`}
                </span>
              </button>
            )
          })}
        </div>
      </section>

      {/* Value stack and totals */}
      <section aria-labelledby="value-stack-title" className="flex flex-col gap-6 rounded-2xl bg-[#0F1E3D] p-6 text-white shadow-md lg:p-8">
        <div className="flex flex-col justify-between gap-2 border-b border-[#294378] pb-4 sm:flex-row sm:items-end">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-bold uppercase tracking-wider text-[#F7A26B]">Value Stack</span>
            <h2 id="value-stack-title" className="text-2xl font-extrabold tracking-tight lg:text-3xl">{planTitle}</h2>
          </div>
          <span className="text-sm text-slate-300">{formatLabel} · {otherFormat}</span>
        </div>

        <ul className="flex flex-col divide-y divide-[#294378]">
          <StackRow
            testId="stack-classes"
            title={`${plan.months * schedule.classesPerMonth} live small-group classes`}
            detail={`Groups of 6–8 students; ${schedule.text}`}
            value={<StackValue amount={totals.tuition} />}
          />
          {subject === 'math' && band === 'high' ? (
            <StackRow testId="stack-finals" title="Finals exam prep" detail="For IM2 and high school math" value={<IncludedPill />} />
          ) : null}
          <StackRow
            testId="stack-omnix360"
            title={
              <>
                <a
                  href={`#${OMNIX360_SECTION_ID}`}
                  className="underline decoration-[#F7A26B] decoration-2 underline-offset-4 transition-colors hover:text-[#F7A26B]"
                >
                  Omnix360
                </a>{' '}
                parent dashboard
              </>
            }
            detail="Every topic mastered and every gap, updated continuously."
            value={<IncludedPill />}
          />
          <StackRow title="Quizzes on each topic" detail="Every topic checked before moving on." value={<IncludedPill />} />
          <StackRow
            title="Group homework support"
            detail={`Up to ${HOMEWORK_SUPPORT_SESSIONS_PER_MONTH} sessions a month for the enrolled subject.`}
            value={<IncludedPill />}
          />
          {plan.paidUpfront ? (
            <>
              <StackRow
                testId="stack-one-on-one"
                title={`${oneOnOnePhrase(plan.oneOnOneSessions)} with the teacher`}
                detail="One hour each, for your child only."
                value={<StackValue amount={totals.oneOnOneValue} />}
              />
              <StackRow testId="stack-fee" title="Enrollment fee waived" detail="Because you pay the term upfront." value={<StackValue amount={ENROLLMENT_FEE} />} />
            </>
          ) : null}
        </ul>

        <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-3">
          <div className="flex flex-col justify-between gap-1 rounded-xl border border-[#294378] bg-[#172B54] p-5">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Total value</span>
            <span data-testid="total-value" className="text-3xl font-extrabold tabular-nums lg:text-4xl">{formatUsd(totals.totalValue)}</span>
            <span className="text-xs text-slate-300">
              {plan.paidUpfront ? 'tuition + one-on-one sessions + waived fee' : `${plan.months} × ${formatUsd(monthly)} tuition`}
            </span>
          </div>

          <div className="flex flex-col justify-between gap-1 rounded-xl bg-white p-5 text-[#0F172A]">
            <span className="text-xs font-bold uppercase tracking-wider text-[#475569]">{plan.paidUpfront ? 'You pay' : 'You pay today'}</span>
            <span data-testid="total-pay" className="text-3xl font-extrabold tabular-nums text-[#1F396D] lg:text-4xl">{formatUsd(totals.dueToday)}</span>
            <span data-testid="total-pay-detail" className="text-xs text-[#475569]">
              {plan.paidUpfront
                ? `${plan.months} × ${formatUsd(monthly)}, paid once by bank (ACH)`
                : `then ${formatUsd(totals.dueLater)} on day ${SECOND_PAYMENT_DAY}, by bank (ACH)`}
            </span>
          </div>

          <div className="flex flex-col justify-between gap-1 rounded-xl bg-[#F7A26B] p-5 text-[#0F172A]">
            <span className="text-xs font-bold uppercase tracking-wider text-[#7A2E0B]">Included at no extra cost</span>
            <span data-testid="total-included" className="text-3xl font-extrabold tabular-nums lg:text-4xl">{formatUsd(totals.includedValue)}</span>
            <span className="text-xs text-[#7A2E0B]">
              {plan.paidUpfront
                ? `${formatUsd(ENROLLMENT_FEE)} fee waived + ${formatUsd(totals.oneOnOneValue)} one-on-one time`
                : `No one-on-one sessions · ${formatUsd(ENROLLMENT_FEE)} enrollment fee`}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-[#294378] bg-[#172B54] px-5 py-3.5">
          <CalendarDays aria-hidden="true" className="h-5 w-5 shrink-0 text-[#F7A26B]" />
          <p className="text-sm font-medium text-slate-100">Within your first month, you&apos;ll see exactly where your child stands in Omnix360.</p>
        </div>
      </section>

      <Omnix360Section />

      {reviews}

      {/* Call to action */}
      <section aria-labelledby="pricing-cta-title" className="flex flex-col justify-between gap-6 rounded-2xl bg-[#0F1E3D] p-6 text-white lg:flex-row lg:items-center lg:p-8">
        <div className="flex max-w-xl flex-col gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck aria-hidden="true" className="h-5 w-5 shrink-0 text-[#F7A26B]" />
            <h2 id="pricing-cta-title" className="text-base font-bold text-white">Not a fit after the assessment? You pay nothing.</h2>
          </div>
          <p className="text-sm text-slate-200 lg:text-base">Start with a free 40-minute assessment. We place your child, then you choose a plan.</p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-4">
          <Link
            href={assessmentHref}
            className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#B84A17] px-6 py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#9A3C11] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Book a free assessment
          </Link>
          <Link
            href={publicPath('/book-assessment', locale)}
            className="text-sm font-semibold text-white underline underline-offset-4 transition-colors hover:text-[#F7A26B]"
          >
            Or the {formatUsd(49)} Full Diagnostic
          </Link>
        </div>
      </section>
    </>
  )
}
