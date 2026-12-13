import Image from 'next/image';
import { type Locale } from '@/lib/i18n';
import ContainerDimensionsSection from '@/components/containers/ContainerDimensionsSection';
import ContainerSizeMorph from '@/components/containers/ContainerSizeMorph';
import ContainerSpecsTable from '@/components/containers/ContainerSpecsTable';
import ContainerFAQ from '@/components/containers/ContainerFAQ';
import FloatingStockWhatsAppCard from '@/components/containers/FloatingStockWhatsAppCard';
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

  return (
    <div className="relative min-h-screen pt-8 md:pt-14 pb-16 px-4 overflow-x-clip">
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
        <ContainerSpecsTable locale={locale} asPageTitle />

        <div className="space-y-6 md:space-y-8">
          <div className="text-center">
            <h2 className="text-2xl md:text-4xl font-display font-black text-dark-900 tracking-tight mb-2.5">
              {locale === 'tr' ? 'Konteyner Karşılaştırma Animasyonu' : 'Container Comparison Animation'}
            </h2>
            <p className="text-sm md:text-base text-dark-700 max-w-2xl mx-auto leading-relaxed">
              {locale === 'tr'
                ? 'Kategoriye göre filtreleyin; her konteyner tipinin teknik çizimini, iç-dış ölçülerini ve palet yerleşimini inceleyin.'
                : 'Filter by category to inspect technical drawings, internal/external dimensions and pallet plans for each container type.'}
            </p>
          </div>
          <ContainerSizeMorph locale={locale} />
          <ContainerDimensionsSection locale={locale} />
        </div>

        <ContainerFAQ locale={locale} />
      </div>
      <FloatingStockWhatsAppCard locale={locale} />
    </div>
  );
}
