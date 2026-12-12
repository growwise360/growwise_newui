/**
 * Online Science (Chemistry, Physics, AP) is hidden for now (owner decision 2026-12-12):
 * the pages 404, and science is left out of the sitemap, menus, Online Tutoring, pricing,
 * and the assessment form. Set this to true to bring it all back.
 */
export const ONLINE_SCIENCE_ENABLED = false as boolean

export const ONLINE_SCIENCE_COURSES = [
  {
    slug: 'chemistry',
    title: 'Online Chemistry Classes for High School',
    name: 'High School Chemistry',
    subject: 'Chemistry',
    grades: 'Grades 9–12',
    lanes: 'Core and Advanced (Honors/AP)',
    prerequisites: 'Placement is confirmed after a parent assessment and teacher review.',
    description: 'High school Chemistry instruction with live online classes and simulations. Hands-on labs remain with the student’s school.',
  },
  {
    slug: 'physics',
    title: 'Online Physics Classes for High School',
    name: 'High School Physics',
    subject: 'Physics',
    grades: 'Grades 9–12',
    lanes: 'Core and Advanced (Honors/AP)',
    prerequisites: 'Placement is confirmed after a parent assessment and teacher review. AP Physics C requires calculus.',
    description: 'High school Physics instruction with live online classes and simulations. Hands-on labs remain with the student’s school.',
  },
  {
    slug: 'ap-chemistry',
    title: 'AP Chemistry Online Classes',
    name: 'AP Chemistry',
    subject: 'Chemistry',
    grades: 'Grades 9–12',
    lanes: 'Advanced (AP)',
    prerequisites: 'Teacher confirms readiness and course fit after assessment.',
    description: 'Advanced Placement Chemistry instruction with online simulations. Hands-on labs remain with the student’s school.',
  },
  {
    slug: 'ap-physics-1',
    title: 'AP Physics 1 Online Classes',
    name: 'AP Physics 1',
    subject: 'Physics',
    grades: 'Grades 9–12',
    lanes: 'Advanced (AP)',
    prerequisites: 'Teacher confirms math readiness and course fit after assessment.',
    description: 'Advanced Placement Physics 1 instruction with online simulations. Hands-on labs remain with the student’s school.',
  },
  {
    slug: 'ap-physics-2',
    title: 'AP Physics 2 Online Classes',
    name: 'AP Physics 2',
    subject: 'Physics',
    grades: 'Grades 9–12',
    lanes: 'Advanced (AP)',
    prerequisites: 'Teacher confirms math readiness and course fit after assessment.',
    description: 'Advanced Placement Physics 2 instruction with online simulations. Hands-on labs remain with the student’s school.',
  },
  {
    slug: 'ap-physics-c-mechanics',
    title: 'AP Physics C: Mechanics Online Classes',
    name: 'AP Physics C: Mechanics',
    subject: 'Physics',
    grades: 'Grades 9–12',
    lanes: 'Advanced (AP)',
    prerequisites: 'Calculus is required. Teacher confirms course fit after assessment.',
    description: 'Advanced Placement Physics C: Mechanics instruction with online simulations. Hands-on labs remain with the student’s school.',
  },
  {
    slug: 'ap-physics-c-electricity-and-magnetism',
    title: 'AP Physics C: Electricity and Magnetism',
    name: 'AP Physics C: Electricity and Magnetism',
    subject: 'Physics',
    grades: 'Grades 9–12',
    lanes: 'Advanced (AP)',
    prerequisites: 'Calculus is required. Teacher confirms course fit after assessment.',
    description: 'Advanced Placement Physics C: Electricity and Magnetism instruction with online simulations. Hands-on labs remain with the student’s school.',
  },
] as const

/** Science courses currently shown on the site (empty while science is hidden). */
export type OnlineScienceCourse = (typeof ONLINE_SCIENCE_COURSES)[number]

export const PUBLISHED_ONLINE_SCIENCE_COURSES: readonly OnlineScienceCourse[] = ONLINE_SCIENCE_ENABLED ? ONLINE_SCIENCE_COURSES : []

/** Online subjects offered on Online Tutoring, pricing, and the assessment form. */
export const ONLINE_SCIENCE_SUBJECTS: readonly ('Chemistry' | 'Physics')[] = ONLINE_SCIENCE_ENABLED ? ['Chemistry', 'Physics'] : []

export function getOnlineScienceCourse(slug: string) {
  return PUBLISHED_ONLINE_SCIENCE_COURSES.find((course) => course.slug === slug)
}
