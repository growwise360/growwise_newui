/**
 * /pricing: Omnix360 parent dashboard section, below the Value Stack.
 * The Value Stack's "Omnix360" link jumps here (#omnix360). "Omnix360" here links to the app.
 * The dashboard is drawn in code with illustrative data (student Dhrit, photo and name used with permission).
 */
import Image from 'next/image'

export const OMNIX360_URL = 'https://omnix.thegrowwise.com'
export const OMNIX360_SECTION_ID = 'omnix360'

const COMPARISON: ReadonlyArray<{ most: string; growwise: string }> = [
  { most: 'Vague "doing fine" updates months later', growwise: 'Live progress and quiz results any time' },
  { most: 'Packets or rotating tutors', growwise: 'Real teacher leading a small group of 6–8' },
  { most: 'Missed topics quietly pile up', growwise: 'AI spots weak topics; teacher fixes them' },
  { most: 'Guessing if sessions are working', growwise: 'Clear topic-by-topic mastery tracking' },
]

const WEEK_BARS: ReadonlyArray<{ day: string; height: string; color: string }> = [
  { day: 'Mon', height: 'h-[22%]', color: 'bg-[#1F396D]' },
  { day: 'Tue', height: 'h-[52%]', color: 'bg-[#B84A17]' },
  { day: 'Wed', height: 'h-[62%]', color: 'bg-[#B84A17]' },
  { day: 'Thu', height: 'h-[84%]', color: 'bg-[#1F396D]' },
  { day: 'Fri', height: 'h-[96%]', color: 'bg-[#B84A17]' },
]

const QUIZ_SCORES: ReadonlyArray<{ topic: string; score: number; width: string; color: string }> = [
  { topic: 'Fractions', score: 90, width: 'w-[90%]', color: 'bg-[#1F396D]' },
  { topic: 'Decimals', score: 75, width: 'w-[75%]', color: 'bg-[#B84A17]' },
  { topic: 'Introduction to Algebra', score: 82, width: 'w-[82%]', color: 'bg-[#1F396D]' },
]

function OmnixLink({ className }: { className: string }) {
  return (
    <a href={OMNIX360_URL} target="_blank" rel="noopener noreferrer" className={className}>
      Omnix360
    </a>
  )
}

/** Omnix360 wordmark: "Omni" orange, "x" navy, raised "360" navy, on a white tab so both colors show on the navy bar. */
function OmnixLogo() {
  return (
    <span data-testid="omnix360-logo" className="inline-flex items-start rounded-md bg-white px-2 py-0.5 leading-none">
      <span className="text-base font-semibold tracking-tight text-[#EB6B4E]">Omni</span>
      <span className="text-base font-semibold tracking-tight text-[#1B2A5E]">x</span>
      <span className="ml-px text-[9px] font-bold text-[#1B2A5E]">360</span>
    </span>
  )
}

function DashboardMockup() {
  return (
    <figure className="flex flex-col gap-2">
      <div
        role="img"
        aria-label="Omnix360 parent dashboard: attendance, weekly math mastery at 88%, teacher feedback and topic quiz scores"
        className="overflow-hidden rounded-2xl border border-[#D9E0EC] bg-[#E6EBF3] shadow-sm"
      >
        <div aria-hidden="true">
          <div className="flex items-center justify-between bg-[#1F396D] px-4 py-2.5 text-white">
            <div className="flex items-center gap-3 text-sm">
              <OmnixLogo />
              <span className="h-4 w-px bg-white/30" />
              <span className="text-xs text-slate-200">Parent Dashboard</span>
            </div>
            <span className="h-6 w-6 rounded-full bg-white/25" />
          </div>
          <div className="flex flex-col gap-3 p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-[#0F172A]">Dashboard</span>
              <span className="hidden gap-3 text-[10px] text-[#475569] sm:flex">
                <span className="border-b border-[#1F396D] font-semibold text-[#1F396D]">Dashboard</span>
                <span>Schedule</span>
                <span>Grades</span>
                <span>Messages</span>
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-[2fr_3fr]">
              <div className="flex flex-col items-center gap-2 rounded-lg bg-white p-3">
                <span className="self-start text-xs font-semibold text-[#0F172A]">Student Overview</span>
                <Image
                  src="/images/omnix360/student-avatar.webp"
                  alt=""
                  width={48}
                  height={48}
                  data-testid="omnix360-student-photo"
                  className="h-12 w-12 rounded-full object-cover ring-2 ring-[#DCE4F2]"
                />
                <span className="text-[11px] text-[#475569]">Dhrit · Grade 6</span>
                <span className="flex w-full items-center justify-between rounded bg-[#F1F4F9] px-2 py-1 text-[10px] text-[#0F172A]">
                  Attendance: 95%
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                </span>
              </div>
              <div className="flex flex-col gap-2 rounded-lg bg-white p-3">
                <span className="text-xs font-semibold text-[#0F172A]">Weekly Math Mastery</span>
                <div className="flex items-end gap-4">
                  <div className="flex h-24 flex-1 items-end justify-between gap-2 border-b border-[#E2E8F0]">
                    {WEEK_BARS.map((bar) => (
                      <div key={bar.day} className="flex h-full flex-1 flex-col items-center justify-end">
                        <span className={`w-full rounded-t-sm ${bar.height} ${bar.color}`} />
                      </div>
                    ))}
                  </div>
                  <span className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-full border-[5px] border-[#B84A17] border-t-[#F5D2BE]">
                    <span className="text-sm font-bold text-[#0F172A]">88%</span>
                    <span className="text-[8px] text-[#475569]">Mastery</span>
                  </span>
                </div>
                <div className="flex justify-between pr-20 text-[9px] text-[#64748B]">
                  {WEEK_BARS.map((bar) => (
                    <span key={bar.day} className="flex-1 text-center">{bar.day}</span>
                  ))}
                </div>
              </div>
              <div className="flex flex-col gap-1.5 rounded-lg bg-white p-3">
                <span className="text-xs font-semibold text-[#0F172A]">Teacher Feedback Summary</span>
                <span className="text-[10px] leading-relaxed text-[#475569]">
                  Making great progress in algebra. Focus on practicing multi-step equations this week.
                </span>
              </div>
              <div className="flex flex-col gap-2 rounded-lg bg-white p-3">
                <span className="text-xs font-semibold text-[#0F172A]">Topic Quiz Scores</span>
                {QUIZ_SCORES.map((quiz) => (
                  <div key={quiz.topic} className="flex flex-col gap-1">
                    <span className="flex justify-between text-[10px] text-[#475569]">
                      {quiz.topic}
                      <span>{quiz.score}%</span>
                    </span>
                    <span className="h-1.5 w-full rounded-full bg-[#E2E8F0]">
                      <span className={`block h-1.5 rounded-full ${quiz.width} ${quiz.color}`} />
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </figure>
  )
}

export function Omnix360Section() {
  return (
    <section
      id={OMNIX360_SECTION_ID}
      aria-labelledby="omnix360-title"
      data-testid="omnix360-section"
      className="flex scroll-mt-48 flex-col gap-6 rounded-2xl border border-[#D9E0EC] bg-white p-6 shadow-sm lg:p-8"
    >
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div className="flex flex-col gap-1.5">
          <p className="text-xs font-bold uppercase tracking-wider text-[#B84A17]">
            <OmnixLink className="underline-offset-4 hover:underline" /> Parent Dashboard
          </p>
          <h2 id="omnix360-title" className="text-2xl font-extrabold tracking-tight text-[#1F396D] lg:text-4xl">
            See where your child stands from month one
          </h2>
        </div>
        <p className="self-start rounded-full bg-[#EEF2F8] px-4 py-2 text-sm font-semibold text-[#1F396D] lg:self-auto">
          Real teachers. AI works behind the scenes.
        </p>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        <DashboardMockup />

        <table className="w-full overflow-hidden rounded-xl border border-[#D9E0EC] text-left text-sm lg:text-base">
          <caption className="pb-3 text-left text-lg font-bold text-[#1F396D]">
            Most tutoring vs GrowWise +{' '}
            <OmnixLink className="underline decoration-[#B84A17]/40 underline-offset-4 hover:decoration-[#B84A17]" />
          </caption>
          <thead className="bg-[#F1F4F9] text-xs font-bold uppercase tracking-wider">
            <tr>
              <th scope="col" className="w-1/2 px-4 py-3 text-[#475569]">Most tutoring</th>
              <th scope="col" className="w-1/2 border-l border-[#D9E0EC] px-4 py-3 text-[#1F396D]">
                GrowWise + <OmnixLink className="underline-offset-4 hover:underline" />
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {COMPARISON.map((row) => (
              <tr key={row.most}>
                <td className="px-4 py-3.5 align-top text-[#64748B]">{row.most}</td>
                <td className="border-l border-[#D9E0EC] bg-[#F8FAFD] px-4 py-3.5 align-top font-semibold text-[#0F172A]">{row.growwise}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
