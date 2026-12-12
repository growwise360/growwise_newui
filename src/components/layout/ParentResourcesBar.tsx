import Link from 'next/link';
import { FileText, ArrowRight } from 'lucide-react';

// Matches the free courses on thegrowwise.com/courses (see src/data/free-online-courses.ts).
const ASSESSMENTS = [
  { label: 'Math · Grades 3–8', badge: '🧮' },
  { label: 'Algebra 2', badge: '📐' },
  { label: 'Python', badge: '💻' },
];

/**
 * Compact bar above the footer: points families to free online courses and
 * self-assessments (listed on /resources/free-courses, hosted on thegrowwise.com/courses).
 * Separate from the in-center GrowWise assessment.
 */
export default function ParentResourcesBar() {
  return (
    <section
      className="bg-[#1F396D] py-6 px-4"
      aria-label="Free online courses and self-assessments"
    >
      <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3">
          <FileText
            className="w-6 h-6 text-[#F47A36] flex-shrink-0 mt-0.5 sm:mt-0"
            aria-hidden
          />
          <div>
            <p className="font-bold text-white text-sm sm:text-base">
              Free Online Courses &amp; Self-Assessments
            </p>
            <p className="mt-0.5 text-xs text-white/80 sm:text-sm">
              Self-paced on the GrowWise course site, separate from our in-center assessment.
            </p>
            <div className="flex flex-wrap gap-2 mt-2">
              {ASSESSMENTS.map((a) => (
                <span
                  key={a.label}
                  className="inline-flex items-center gap-1.5 bg-white/10 text-white/90 rounded-full px-3 py-0.5 text-xs font-medium"
                >
                  <span aria-hidden>{a.badge}</span>
                  {a.label}
                </span>
              ))}
            </div>
          </div>
        </div>

        <Link
          href="/resources/free-courses"
          className="flex-shrink-0 inline-flex items-center gap-2 bg-[#C44B0A] hover:bg-[#A83E05] text-white font-semibold text-sm rounded-full px-5 py-2.5 transition-colors whitespace-nowrap shadow-lg"
        >
          Browse Free Courses &amp; Assessments
          <ArrowRight className="w-4 h-4" aria-hidden />
        </Link>
      </div>
    </section>
  );
}
