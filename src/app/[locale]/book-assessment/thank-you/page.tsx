import { getFormThankYouContent } from '@/data/form-thank-you/getFormThankYouContent';
import {
  applyBookAssessmentThankYouState,
  getBookAssessmentThankYouState,
} from '@/data/form-thank-you/bookAssessmentStates';
import { FormThankYouView } from '@/components/form-thank-you/FormThankYouView';
import { ParentOrientationVideo } from '@/components/form-thank-you/ParentOrientationVideo';

export default async function BookAssessmentThankYouPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ booked?: string | string[]; type?: string | string[] }>;
}) {
  const { locale } = await params;
  const state = getBookAssessmentThankYouState(await searchParams);
  const content = applyBookAssessmentThankYouState(
    getFormThankYouContent('book-assessment', locale),
    state,
  );
  return (
    <FormThankYouView
      content={content}
      locale={locale}
      // Video only once booked: on the other states nothing should compete with the next step.
      afterHighlights={state === 'booked' ? <ParentOrientationVideo /> : undefined}
    />
  );
}
