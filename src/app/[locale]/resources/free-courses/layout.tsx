import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { generateMetadataFromPath } from '@/lib/seo/metadata'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  return (
    generateMetadataFromPath('/resources/free-courses', locale) ?? {
      title: 'Free Online Courses & Self-Assessments | GrowWise',
      description:
        'Free self-paced math self-checks, practice sets, and a beginner Python course from GrowWise, plus free parent resources.',
    }
  )
}

export default function FreeCoursesLayout({ children }: { children: ReactNode }) {
  return children
}
