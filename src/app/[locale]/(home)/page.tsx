import type { Metadata } from 'next';
import { getValidLocale } from '@/i18n/localeConfig';
import HomeClient from '@/components/pages/HomeClient';
import { generateMetadataFromPath } from '@/lib/seo/metadata';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = getValidLocale(rawLocale);
  return generateMetadataFromPath('/', locale) ?? {};
}

export default function HomePage() {
  return <HomeClient />;
}
