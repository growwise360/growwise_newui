import Link from 'next/link';
import type { TuitionLink } from '@/lib/tuitionLink';
import { publicPath } from '@/lib/publicPath';

interface TuitionLinkNoteProps {
  tuition: TuitionLink;
  locale: string;
}

/** Secondary "See tuition" link on the assessment thank-you page (navy outline; booking stays primary). */
export function TuitionLinkNote({ tuition, locale }: TuitionLinkNoteProps) {
  return (
    <div className="mt-8 text-center" data-testid="thank-you-tuition">
      <p className="text-sm leading-relaxed text-slate-600">{tuition.priceLine}</p>
      <Link
        href={publicPath(tuition.path, locale)}
        className="mt-3 inline-flex min-h-[44px] items-center justify-center rounded-full border-[1.5px] border-[#1F396D] bg-white px-6 py-2.5 text-sm font-semibold text-[#1F396D] transition-colors hover:bg-slate-50"
      >
        {tuition.label}
      </Link>
    </div>
  );
}
