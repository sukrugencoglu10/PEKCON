import type { Metadata } from 'next';
import LegalPage from '@/components/legal/LegalPage';
import { LEGAL_DOCS, LEGAL_PATHS } from '@/lib/legal';

export const revalidate = 86400;

type Params = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params;
  const lang = locale === 'en' ? 'en' : 'tr';
  const doc = LEGAL_DOCS.privacy[lang];
  const tr = `https://pekcon.com${LEGAL_PATHS.privacy.tr}`;
  const en = `https://pekcon.com${LEGAL_PATHS.privacy.en}`;
  return {
    title: doc.metaTitle,
    description: doc.metaDescription,
    alternates: {
      canonical: lang === 'en' ? en : tr,
      languages: { 'tr-TR': tr, 'en-US': en, 'x-default': tr },
    },
  };
}

export default async function PrivacyNoticePage({ params }: Params) {
  const { locale } = await params;
  const lang = locale === 'en' ? 'en' : 'tr';
  return <LegalPage doc={LEGAL_DOCS.privacy[lang]} locale={lang} current="privacy" />;
}
