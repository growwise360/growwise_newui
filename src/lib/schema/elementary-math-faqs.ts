import type { FAQItem } from '@/components/schema/FAQSchema'
import { OMNIX_PROGRESS_FAQ } from '@/lib/omnixProgressFaq'

/** Visible accordion FAQs on /academic/math/elementary — single source for UI + JSON-LD in layout */
export const ELEMENTARY_MATH_VISIBLE_FAQS: FAQItem[] = [
  {
    question: 'What grades does the elementary math program cover?',
    answer:
      'Grades 3–5. Students are grouped by skill level from the diagnostic assessment, not strictly by grade level. A Grade 3 student working at a Grade 2 level in fractions would start at the Grade 2 fraction entry point.',
  },
  {
    question: 'My child is in Grade 4 but really struggling — is it too late to fix?',
    answer:
      'No. The gaps that appear in Grade 4 and 5 are almost always fixable in 4–8 weeks of targeted instruction once the root concept is identified. The diagnostic finds it; the program closes it.',
  },
  {
    question: 'How do you group students if they are from different grades?',
    answer:
      'Grouping is by skill profile from the diagnostic. A Grade 3 and a Grade 4 student with the same gap in fraction fundamentals would be placed together. Grade level alone is not the grouping criterion.',
  },
  {
    question: "What if my child's school uses a different curriculum than Common Core?",
    answer:
      'We align to the underlying mathematical concepts, which are consistent across most K–5 curricula. The diagnostic tells us where your child\'s specific gaps are — not just what their school has or hasn\'t covered.',
  },
  {
    question: 'Will my child fall behind in school while doing this program?',
    answer:
      'No. The program runs alongside school. Students attend their regular class. The GrowWise sessions target the gaps that are making school harder — they do not replace school instruction.',
  },
  {
    question: 'How do I know if the program is working?',
    answer:
      'You receive a progress report at the end of each month showing which concepts were covered, which mistake patterns were corrected, and what the next month will focus on. The diagnostic at program start gives you a baseline to compare against.',
  },
  {
    question: 'How does the program prepare elementary students for middle school advanced math?',
    answer:
      'Many students end up on the regular math pathway in 6th grade not because they lack ability, but because the foundation was never built in Grades 3–5. The GrowWise elementary program is designed as a readiness pipeline for the accelerated middle school track — Integrated Math 1 and the advanced pathway in DUSD, PUSD, and SRVUSD. Through the Beginner, Champ, and Pro levels, students build number sense, algebraic thinking, and problem-solving reasoning before middle school begins. Starting in 3rd or 4th grade gives your child the strongest chance of qualifying for the advanced pathway by 6th grade.',
  },
  {
    question: 'What are the Beginner, Champ, and Pro levels?',
    answer:
      'They are the three curriculum levels within GrowWise Elementary Math. Beginner is for students who are below grade level and catching up. Champ is for students at grade level building consistency. Pro is for students already ahead who want to accelerate further. The free 40-minute assessment determines which level your child starts at — parents do not choose.',
  },
  {
    question: 'How does a student move from one level to the next?',
    answer:
      'Students move to the next level when their teacher sees they have mastered the current one. Until then, they keep building at their current level. There is no penalty for staying — the goal is that students are genuinely ready before moving forward, not just ready on paper.',
  },
  {
    question: 'What is the paid trial session?',
    answer:
      'A single 60-minute instructional session where your child works with a GrowWise instructor on real grade-level problems. At the end we give you a debrief on what we found and which program fits. Current session and program pricing is shared before enrollment.',
  },
  {
    question: 'Is there an enrollment fee?',
    answer:
      'Package pricing, including the enrollment fee, is shared in your private offer after the free assessment. The enrollment fee is waived when you pay for a package in full upfront.',
  },
  OMNIX_PROGRESS_FAQ,
]
