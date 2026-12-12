/**
 * Free self-paced courses hosted on the GrowWise course site (thegrowwise.com/courses).
 * Titles match the course site exactly (checked 2026-12-12); slugs are the course URLs.
 * Update this list when a course is renamed, added, or removed on the course site.
 */
export const FREE_COURSES_SITE_URL = 'https://thegrowwise.com/courses/'

export interface FreeOnlineCourse {
  title: string
  slug: string
}

export interface FreeOnlineCourseGroup {
  id: 'math-self-checks' | 'assessments-practice' | 'coding'
  title: string
  description: string
  courses: readonly FreeOnlineCourse[]
}

export const FREE_ONLINE_COURSE_GROUPS: readonly FreeOnlineCourseGroup[] = [
  {
    id: 'math-self-checks',
    title: 'Math mistake self-checks',
    description: 'Short grade-level checks that show which kinds of math mistakes keep coming back.',
    courses: [
      { title: 'Grade 3 Math Mistake Self-Check', slug: 'math-gap-pattern-finder-grade-3' },
      { title: 'Grade 4 Math Mistake Self-Check', slug: 'grade-4-math-mistake-self-check' },
      { title: 'Grade 5 Math Mistake Pattern Finder', slug: 'grade-5-math-mistake-self-check' },
      { title: 'Grade 6 Math Mistake Pattern Finder', slug: 'grade-6-math-mistake-self-check' },
      { title: 'Grade 7 Math Mistake Pattern Finder', slug: 'grade-7-math-mistake-self-check' },
      { title: 'Grade 8 Math Mistake Pattern Finder', slug: 'grade-8-math-mistake-self-check' },
    ],
  },
  {
    id: 'assessments-practice',
    title: 'Online assessments & practice',
    description: 'Self-paced assessments and practice sets students can work through on their own.',
    courses: [
      { title: 'Math Assessment Grade 6', slug: 'math-assessment-grade-6-2' },
      { title: 'Math Assessment Grade 7', slug: 'math-assessment-grade-6' },
      { title: 'Grade 7 - Integrated Math Practice Sets', slug: 'grade-7-integrated-math-practice-sets' },
      { title: 'Algebra 2 Assessment', slug: 'algebra-2-assessment' },
      { title: 'Advanced Math Practice Sessions', slug: 'advanced-math-practice-sessions' },
    ],
  },
  {
    id: 'coding',
    title: 'Coding',
    description: 'A self-paced starting point for students new to programming.',
    courses: [{ title: 'Python For Beginners', slug: 'python-for-beginners' }],
  },
] as const

export function freeCourseHref(slug: string): string {
  return `${FREE_COURSES_SITE_URL}${slug}/`
}

/** Free resources hosted on growwiseschool.org itself. */
export const FREE_SITE_RESOURCES = [
  {
    title: 'Parent Downloads',
    description: 'Free Math and English study plans and worksheets parents can use at home.',
    href: '/resources/downloads',
  },
  {
    title: '5-Minute Readiness Check',
    description: 'A quick checklist for spotting math and reading readiness gaps.',
    href: '/readinesschecklist',
  },
  {
    title: 'Math Mistake Self-Check',
    description: 'Find the pattern behind repeated math mistakes, right on this site.',
    href: '/self-check',
  },
  {
    title: 'GrowWise Blogs & printable guides',
    description: 'Parent and student guides, including printable practice resources.',
    href: '/growwise-blogs',
  },
] as const
