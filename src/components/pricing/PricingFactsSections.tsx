import Link from 'next/link'
import { formatUsd } from '@/config/class-prices'
import { PRICE_ROWS, PRICING_FAQS, SUBJECT_HUB_PATH } from '@/lib/pricingFacts'
import { publicPath } from '@/lib/publicPath'

interface PricingFactsProps {
  locale: string
}

/** Every monthly price in plain HTML, so it can be read without running the calculator. */
export function PriceTableSection({ locale }: PricingFactsProps) {
  return (
    <section
      aria-labelledby="all-prices-title"
      data-testid="all-prices"
      className="flex flex-col gap-4 rounded-2xl border border-[#CBD5E1] bg-white p-6 shadow-sm lg:p-8"
    >
      <div className="flex flex-col gap-1">
        <h2 id="all-prices-title" className="text-2xl font-extrabold tracking-tight text-[#1F396D]">All monthly prices</h2>
        <p className="text-sm text-[#475569]">Same price live online or in person in Dublin, CA. Your child&apos;s level is set by the free assessment.</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="bg-[#F1F4F9] text-xs font-bold uppercase tracking-wider text-[#475569]">
            <tr>
              <th scope="col" className="px-4 py-3">Class</th>
              <th scope="col" className="px-4 py-3">Core</th>
              <th scope="col" className="px-4 py-3">Advanced</th>
              <th scope="col" className="px-4 py-3">Schedule</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {PRICE_ROWS.map((row) => (
              <tr key={`${row.subject}-${row.band}`}>
                <th scope="row" className="px-4 py-3 font-semibold text-[#0F172A]">
                  <Link
                    href={publicPath(SUBJECT_HUB_PATH[row.subject], locale)}
                    className="text-[#1F396D] underline decoration-[#1F396D]/30 underline-offset-4 hover:decoration-[#1F396D]"
                  >
                    {row.subjectLabel}
                  </Link>{' '}
                  · {row.bandLabel}
                </th>
                <td className="px-4 py-3 font-bold tabular-nums text-[#1F396D]">{formatUsd(row.core)}/mo</td>
                <td className="px-4 py-3 tabular-nums text-[#0F172A]">
                  {row.advanced === null ? <span className="text-[#64748B]">Not offered</span> : `${formatUsd(row.advanced)}/mo`}
                </td>
                <td className="px-4 py-3 text-[#475569]">{row.schedule}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

/** Visible FAQ; the same items feed the page's FAQPage JSON-LD. */
export function PricingFaqSection() {
  return (
    <section
      aria-labelledby="pricing-faq-title"
      data-testid="pricing-faq"
      className="flex flex-col gap-4 rounded-2xl border border-[#CBD5E1] bg-white p-6 shadow-sm lg:p-8"
    >
      <h2 id="pricing-faq-title" className="text-2xl font-extrabold tracking-tight text-[#1F396D]">Tuition questions</h2>
      <div className="flex flex-col divide-y divide-[#E2E8F0]">
        {PRICING_FAQS.map((faq) => (
          <div key={faq.question} className="flex flex-col gap-1.5 py-4 first:pt-0 last:pb-0">
            <h3 className="text-base font-bold text-[#0F172A]">{faq.question}</h3>
            <p className="text-sm leading-relaxed text-[#475569]">{faq.answer}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
