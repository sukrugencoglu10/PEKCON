import type { Metadata } from 'next';
import { generatePermutations } from 'flags/next';
import type { Locale } from '@/lib/i18n';
import { heroCtaTest, homeFlags } from '@/flags';
import HomeContent, { buildHomeMetadata } from '../../_home';

export const revalidate = 86400;

export async function generateStaticParams() {
  const codes = await generatePermutations(homeFlags);
  const locales: Locale[] = ['tr', 'en'];
  return locales.flatMap((locale) => codes.map((code) => ({ locale, code })));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale; code: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return buildHomeMetadata(locale);
}

export default async function HomeVariantPage({
  params,
}: {
  params: Promise<{ locale: Locale; code: string }>;
}) {
  const { locale, code } = await params;
  const heroVariant = await heroCtaTest(code, homeFlags);
  return <HomeContent locale={locale} heroVariant={heroVariant} />;
}
