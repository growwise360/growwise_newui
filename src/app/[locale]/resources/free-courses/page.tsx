import Link from 'next/link'
import { ArrowRight, BookOpen, Code2, ExternalLink, GraduationCap, Target } from 'lucide-react'
import {
  FREE_COURSES_SITE_URL,
  FREE_ONLINE_COURSE_GROUPS,
  FREE_SITE_RESOURCES,
  freeCourseHref,
  type FreeOnlineCourseGroup,
} from '@/data/free-online-courses'

const GROUP_ICONS: Record<FreeOnlineCourseGroup['id'], typeof Target> = {
  'math-self-checks': Target,
  'assessments-practice': GraduationCap,
  coding: Code2,
}

export default function FreeCoursesPage() {
  return (
    <main className="min-h-screen bg-white font-sans">
      <section className="border-b border-slate-200 bg-slate-50 py-14 sm:py-20" aria-labelledby="free-courses-title">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6">
          <p className="text-xs font-bold uppercase tracking-wide text-[#A83E05] sm:text-sm">Free Resources &amp; Courses</p>
          <h1 id="free-courses-title" className="font-heading mt-3 text-3xl font-bold leading-tight text-[#1F396D] sm:text-5xl">
            Free online courses and self-assessments
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-700 sm:text-lg">
            Self-paced math checks, practice sets, and a beginner Python course on the GrowWise course site, plus free
            parent resources on this site. Students sign in on the course site to start.
          </p>
          <a
            href={FREE_COURSES_SITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="free-courses-browse-all"
            className="mt-7 inline-flex min-h-[48px] items-center justify-center rounded-lg bg-[#C44B0A] px-6 text-sm font-bold text-white transition-colors hover:bg-[#A83E05] sm:text-base"
          >
            Browse all free courses
            <ExternalLink className="ml-2 h-4 w-4" aria-hidden />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </div>
      </section>

      <section className="py-12 sm:py-16" aria-labelledby="online-courses-heading">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-3xl text-center">
            <h2 id="online-courses-heading" className="font-heading text-2xl font-bold text-[#1F396D] sm:text-3xl">
              Free online courses
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Each course opens on thegrowwise.com in a new tab.
            </p>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {FREE_ONLINE_COURSE_GROUPS.map((group) => {
              const Icon = GROUP_ICONS[group.id]
              return (
                <article
                  key={group.id}
                  id={group.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-6 shadow-sm scroll-mt-32"
                >
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#1F396D] text-white shadow-sm">
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <h3 className="font-heading mt-5 text-xl font-bold text-[#1F396D]">{group.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">{group.description}</p>
                  <ul className="mt-5 space-y-1">
                    {group.courses.map((course) => (
                      <li key={course.slug}>
                        <a
                          href={freeCourseHref(course.slug)}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-testid="free-course-link"
                          className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[#1F396D] underline-offset-2 hover:text-[#A83E05] hover:underline"
                        >
                          {course.title}
                          <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden />
                          <span className="sr-only">(opens in a new tab)</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section className="border-t border-slate-200 bg-slate-50 py-12 sm:py-16" aria-labelledby="site-resources-heading">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-3xl text-center">
            <h2 id="site-resources-heading" className="font-heading text-2xl font-bold text-[#1F396D] sm:text-3xl">
              Free resources on this site
            </h2>
          </div>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {FREE_SITE_RESOURCES.map((resource) => (
              <li key={resource.href}>
                <Link
                  href={resource.href}
                  className="flex h-full items-start gap-3 rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-[#F16112]"
                >
                  <BookOpen className="mt-0.5 h-5 w-5 shrink-0 text-[#F16112]" aria-hidden />
                  <span>
                    <span className="block font-bold text-[#1F396D]">{resource.title}</span>
                    <span className="mt-1 block text-sm leading-relaxed text-slate-600">{resource.description}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-[#1F396D] py-14 sm:py-16" aria-labelledby="free-courses-cta">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <h2 id="free-courses-cta" className="font-heading text-2xl font-bold text-white sm:text-3xl">
            Want a teacher to look at the results?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/90 sm:text-base">
            These free courses are self-paced and separate from the GrowWise assessment. To have a GrowWise teacher
            review your child&apos;s skills, request an assessment.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/book-assessment?source=free-courses"
              className="inline-flex min-h-[48px] items-center justify-center rounded-lg bg-white px-6 text-sm font-bold text-[#1F396D] transition-colors hover:bg-slate-100 sm:text-base"
            >
              Request a free assessment
              <ArrowRight className="ml-2 h-4 w-4" aria-hidden />
            </Link>
            <Link
              href="/resources/student-corner"
              className="inline-flex min-h-[48px] items-center justify-center rounded-lg border border-white/40 px-6 text-sm font-bold text-white transition-colors hover:bg-white/10 sm:text-base"
            >
              Visit Student Corner
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
