import SATPage from '@/components/SATPage'
import { DecemberLearningGuides } from '@/components/blogs/DecemberLearningGuides'

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  return <SATPage learningGuides={<DecemberLearningGuides locale={locale} group="tests" />} />
}
