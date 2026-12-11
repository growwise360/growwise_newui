import HighSchoolMathPage from '@/components/HighSchoolMathPage'
import { DecemberLearningGuides } from '@/components/blogs/DecemberLearningGuides'

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  return <HighSchoolMathPage learningGuides={<DecemberLearningGuides locale={locale} group="math" />} />
}
