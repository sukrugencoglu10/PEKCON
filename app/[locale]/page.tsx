import type { Metadata } from 'next';
import type { Locale } from '@/lib/i18n';
import HomeContent, { buildHomeMetadata } from './_home';

// Statik sayfa (ISR). URL parametresi okunmadığı için her ziyarette sunucuda
// yeniden oluşturulmaz. Google Ads ?keyword= istekleri middleware tarafından
// /[locale]/k/[keyword] altındaki önceden oluşturulmuş sayfalara yönlendirilir.
export const revalidate = 86400;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return buildHomeMetadata(locale);
}

export default async function HomePage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return <HomeContent locale={locale} />;
}
