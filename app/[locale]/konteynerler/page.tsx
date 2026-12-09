import Link from 'next/link';
import Image from 'next/image';
import { getTranslations, type Locale } from '@/lib/i18n';
import ContainerDimensionsSection from '@/components/containers/ContainerDimensionsSection';
import ContainerSpecsTable from '@/components/containers/ContainerSpecsTable';
import ContainerFAQ from '@/components/containers/ContainerFAQ';
import BreadcrumbJsonLd from '@/components/seo/BreadcrumbJsonLd';
import type { Metadata } from 'next';

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: locale === 'tr'
      ? "Konteyner Ölçüleri ve Tipleri – 20'lik, 40'lık, HC, Reefer | PEKCON"
      : "Container Dimensions & Types – 20ft, 40ft, HC, Reefer | PEKCON",
    description: locale === 'tr'
      ? "20'lik, 40'lık, 40 HC, 45 HC, Reefer, Open Top ve Flat Rack konteyner iç/dış ölçüleri, hacim (m³), boş ağırlık, yük kapasitesi ve palet planları."
      : 'Internal/external dimensions, volume (m³), tare weight, payload and pallet plans for 20ft, 40ft, 40 HC, 45 HC, Reefer, Open Top and Flat Rack.',
    alternates: {
      canonical: locale === 'tr' ? 'https://pekcon.com/tr/konteynerler' : 'https://pekcon.com/en/containers',
      languages: { 'tr-TR': 'https://pekcon.com/tr/konteynerler', 'en-US': 'https://pekcon.com/en/containers', 'x-default': 'https://pekcon.com/tr/konteynerler' },
    },
  };
}

export default async function ContainersPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const t = getTranslations(locale);
  const salesHref = locale === 'en' ? '/en/containers-for-sale' : `/${locale}/satilik-konteyner`;

  return (
    <div className="relative min-h-screen pt-5 md:pt-32 pb-16 px-4 overflow-hidden">
      <div className="fixed inset-0 -z-10 pointer-events-none">
        <Image
          src="/satilik-konteyner-hero.jpg"
          alt=""
          fill
          preload
          loading="eager"
          fetchPriority="high"
          quality={55}
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-white/85" />
      </div>
      <BreadcrumbJsonLd locale={locale} slug="konteynerler" />
      <div className="relative z-10 max-w-7xl mx-auto space-y-14 md:space-y-20">
        <div className="space-y-6 md:space-y-10">
          <h1 className="text-3xl md:text-5xl font-display font-black text-dark-900 text-center">
            {locale === 'tr' ? 'Konteyner Ölçüleri ve Tipleri' : 'Container Dimensions & Types'}
          </h1>
          <div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 flex flex-col items-center text-center sm:flex-row sm:items-center sm:text-left gap-3 sm:gap-4 shadow-sm">
            <p className="flex-1 text-sm md:text-base text-amber-900 leading-relaxed">
              {locale === 'tr' ? (
                <>
                  <strong>Stoklarımız anlık değişiyor.</strong> Güncel konteyner fotoğrafları ve fiyat bilgisi için bizimle WhatsApp iletişim hattımızdan hemen iletişime geçebilirsiniz.
                </>
              ) : (
                <>
                  <strong>Our stock changes constantly.</strong> For the latest container photos and pricing, contact us on our WhatsApp line.
                </>
              )}
            </p>
            <a
              href={`https://wa.me/905427179357?text=${encodeURIComponent(locale === 'tr' ? 'Merhaba, güncel konteyner fotoğrafları ve fiyatları hakkında bilgi almak istiyorum.' : 'Hello, I would like to get the latest container photos and prices.')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-xl bg-green-700 hover:bg-green-800 text-white font-semibold text-sm px-5 py-2.5 transition-colors whitespace-nowrap"
            >
              {locale === 'tr' ? "WhatsApp'tan Yazın" : 'Message on WhatsApp'}
            </a>
          </div>

          <div className="flex justify-center">
            <Link
              href={salesHref}
              className="inline-flex items-center justify-center rounded-lg px-8 py-4 w-full sm:w-auto sm:min-w-[220px] bg-red-600 border border-red-600 text-white hover:bg-red-700 transition-all duration-300 shadow-xl hover:shadow-red-600/30 text-sm font-bold"
            >
              {t.hero.cta3}
            </Link>
          </div>

          <ContainerSpecsTable locale={locale} />
        </div>
        <ContainerDimensionsSection locale={locale} />
        <ContainerFAQ locale={locale} />
      </div>
    </div>
  );
}
