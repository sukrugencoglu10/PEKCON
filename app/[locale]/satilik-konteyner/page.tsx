import type { Metadata } from 'next';
import type { Locale } from '@/lib/i18n';
import ContainersForSaleContent, { buildSalesMetadata } from './_content';

// ISR: 5 dakika önbellek + admin görsel değişikliğinde anında revalidatePath
export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return buildSalesMetadata(locale);
}

export default async function ContainersForSalePage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  return <ContainersForSaleContent locale={locale} priceBoxVariant="whatsapp-first" />;
}
