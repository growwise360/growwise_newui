import { getFormThankYouContent } from '@/data/form-thank-you/getFormThankYouContent';
import {
  applyBookAssessmentThankYouState,
  getBookAssessmentThankYouState,
} from '@/data/form-thank-you/bookAssessmentStates';
import { FormThankYouView } from '@/components/form-thank-you/FormThankYouView';
import { ParentOrientationVideo } from '@/components/form-thank-you/ParentOrientationVideo';
import { TuitionLinkNote } from '@/components/form-thank-you/TuitionLinkNote';
import { tuitionLinkFromQuery } from '@/lib/tuitionLink';

export default async function BookAssessmentThankYouPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    booked?: string | string[];
    type?: string | string[];
    subject?: string | string[];
    band?: string | string[];
  }>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  const state = getBookAssessmentThankYouState(query);
  const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const tuition = tuitionLinkFromQuery(first(query.subject), first(query.band));
  const content = applyBookAssessmentThankYouState(
    getFormThankYouContent('book-assessment', locale),
    state,
  );
  return (
    <FormThankYouView
      content={content}
      locale={locale}
      // Video only once booked. The tuition link sits below the main button on every state.
      afterHighlights={state === 'booked' ? <ParentOrientationVideo /> : undefined}
      afterCtas={<TuitionLinkNote tuition={tuition} locale={locale} />}
    />
  );
}
