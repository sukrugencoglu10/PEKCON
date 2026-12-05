import type { Metadata } from 'next';
import { generatePermutations } from 'flags/next';
import type { Locale } from '@/lib/i18n';
import { salesPageFlags, salesPriceBoxTest } from '@/flags';
import ContainersForSaleContent, { buildSalesMetadata } from '../../_content';

export const revalidate = 300;

export async function generateStaticParams() {
  const codes = await generatePermutations(salesPageFlags);
  const locales: Locale[] = ['tr', 'en'];
  return locales.flatMap((locale) => codes.map((code) => ({ locale, code })));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale; code: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return buildSalesMetadata(locale);
}

export default async function ContainersForSaleVariantPage({
  params,
}: {
  params: Promise<{ locale: Locale; code: string }>;
}) {
  const { locale, code } = await params;
  const priceBoxVariant = await salesPriceBoxTest(code, salesPageFlags);
  return <ContainersForSaleContent locale={locale} priceBoxVariant={priceBoxVariant} />;
}
