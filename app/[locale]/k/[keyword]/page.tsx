import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { Locale } from '@/lib/i18n';
import { KEYWORD_MAP, getKeywordConfig } from '@/lib/keyword-config';
import HomeContent, { buildHomeMetadata } from '../../_home';

// Google Ads keyword'lü ana sayfa varyantları. Ziyaretçi /tr?keyword=x adresini
// görür; middleware isteği buraya içeriden yönlendirir (rewrite). Tüm varyantlar
// build sırasında oluşturulur, listede olmayan keyword 404 döner.
export const revalidate = 86400;
export const dynamicParams = false;

export function generateStaticParams({ params }: { params: { locale: string } }) {
  const map = KEYWORD_MAP[params.locale] || KEYWORD_MAP['tr'];
  return Object.keys(map).map((keyword) => ({ keyword }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale; keyword: string }>;
}): Promise<Metadata> {
  const { locale, keyword } = await params;
  return buildHomeMetadata(locale, keyword);
}

export default async function KeywordHomePage({
  params,
}: {
  params: Promise<{ locale: Locale; keyword: string }>;
}) {
  const { locale, keyword } = await params;
  if (!getKeywordConfig(locale, keyword)) notFound();
  return <HomeContent locale={locale} keyword={keyword} />;
}
