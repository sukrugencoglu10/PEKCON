'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import Image from 'next/image';
import { getTranslations, type Locale } from '@/lib/i18n';

const ContainerQuoteModal = dynamic(() => import('@/components/containers/ContainerQuoteModal'), { ssr: false });

export default function ContainerShowcase({ locale = 'tr' }: { locale?: Locale }) {
  const t = getTranslations(locale);

  const containers = [
    {
      id: '20dc',
      name: locale === 'tr' ? "20' DC Konteyner" : "20' DC Container",
      type: '20DC',
      image: '/20.webp',
      description:
        locale === 'tr'
          ? 'Standart boyut konteyner, genel kargo taşımacılığı için ideal'
          : 'Standard size container, ideal for general cargo transportation',
      specs:
        locale === 'tr'
          ? ['33.2 m³ hacim', '28,180 kg max yük', 'Yeni/Sıfır']
          : ['33.2 m³ volume', '28,180 kg max load', 'New/Zero'],
    },
    {
      id: '40dc',
      name: locale === 'tr' ? "40' DC Konteyner" : "40' DC Container",
      type: '40DC',
      image: '/40.webp',
      description:
        locale === 'tr'
          ? 'Standart yükseklikte konteyner, genel kargo taşımacılığı için'
          : 'Standard height container for general cargo transportation',
      specs:
        locale === 'tr'
          ? ['67.7 m³ hacim', '26,730 kg max yük', 'Standart yükseklik']
          : ['67.7 m³ volume', '26,730 kg max load', 'Standard height'],
    },
    {
      id: '40hc',
      name: locale === 'tr' ? "40' HC Konteyner" : "40' HC Container",
      type: '40HC',
      image: '/40h.webp',
      description:
        locale === 'tr'
          ? 'Yüksek hacimli konteyner, daha fazla yük kapasitesi'
          : 'High volume container, greater load capacity',
      specs:
        locale === 'tr'
          ? ['76.3 m³ hacim', '26,580 kg max yük', 'High Cube']
          : ['76.3 m³ volume', '26,580 kg max load', 'High Cube'],
    },
  ];

  const [selected, setSelected] = useState<(typeof containers)[number] | null>(null);

  return (
    <section className="relative py-20 md:py-24 overflow-hidden bg-dark-900">
      <div className="absolute inset-0 z-0">
        <Image
          src="/Free Cargo Stock Images _ StockCake.webp"
          alt=""
          fill
          quality={60}
          className="object-cover opacity-100"
          sizes="100vw"
        />
      </div>
      <div className="absolute inset-0 bg-black/40 z-[1]" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-16">
          <span className="text-white font-bold tracking-widest uppercase text-xs mb-3 block opacity-90">
            {locale === 'tr' ? 'KONTEYNERLARIMIZ' : 'OUR CONTAINERS'}
          </span>
          <h2 className="text-3xl md:text-4xl font-display font-black text-white mb-6 whitespace-pre-line">
            {t.containers.title.replace('Standartlarda ', 'Standartlarda\n')}
          </h2>
          <div className="w-24 h-1.5 bg-secondary-500 mx-auto mb-8 rounded-full" />
          <p className="text-lg text-gray-200 max-w-2xl px-4 mx-auto leading-relaxed">
            {t.containers.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 max-w-6xl mx-auto">
          {containers.map((container) => (
            <div key={container.id} className="group h-full">
              <div
                className="bg-dark-900/70 rounded-3xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 h-full border border-white/20 hover:border-secondary-500/50 flex flex-col group relative cursor-pointer"
                onClick={() => setSelected(container)}
              >
                <div className="relative w-full h-48 mb-6 rounded-xl overflow-hidden cursor-zoom-in group-hover:scale-105 transition-transform duration-300 bg-white/5">
                  <Image
                    src={container.image}
                    alt={container.name}
                    fill
                    quality={75}
                    sizes="(max-width: 768px) 90vw, 360px"
                    className="object-contain p-4"
                  />
                  <div className="absolute inset-0 bg-black/0 hover:bg-black/10 transition-colors flex items-center justify-center opacity-0 hover:opacity-100">
                    <span className="bg-black/60 text-white text-xs px-2 py-1 rounded">
                      {locale === 'tr' ? 'Büyütmek için tıkla' : 'Click to enlarge'}
                    </span>
                  </div>
                </div>

                <div className="mb-4 flex-grow">
                  <div className="inline-block px-2 py-1 bg-primary-500/30 text-white rounded-full text-xs font-medium mb-2">
                    {container.type}
                  </div>
                  <h3 className="text-xl md:text-2xl font-poppins font-bold text-white mb-2 group-hover:text-primary-300 transition-colors">
                    {container.name}
                  </h3>
                  <p className="text-sm text-gray-200 mb-4 leading-relaxed">{container.description}</p>
                </div>

                <ul className="space-y-3 mb-8">
                  {container.specs.map((spec, idx) => (
                    <li key={idx} className="flex items-center text-sm text-gray-200 font-medium">
                      <div className="w-1.5 h-1.5 bg-primary-400 rounded-full mr-3" />
                      {spec}
                    </li>
                  ))}
                </ul>

                <Link
                  href={`/${locale}/${locale === 'en' ? 'containers' : 'konteynerler'}#${container.id}`}
                  className="mt-auto inline-flex items-center justify-center rounded-lg font-semibold px-6 py-3 text-base w-full bg-secondary-500 text-white hover:bg-secondary-600 transition-all hover:shadow-xl hover:shadow-secondary-500/30"
                  onClick={(e) => e.stopPropagation()}
                >
                  {locale === 'tr' ? 'Detayları Görüntüle' : 'View Details'}
                </Link>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center">
          <Link
            href={locale === 'en' ? '/en/containers-for-sale' : `/${locale}/satilik-konteyner`}
            className="inline-flex items-center justify-center font-semibold bg-primary-600 hover:bg-primary-700 text-white px-10 py-4 text-base md:text-lg rounded-full transition-all hover:shadow-2xl hover:shadow-primary-500/40"
          >
            {locale === 'tr' ? 'Tüm Konteynerleri İncele' : 'Explore All Containers'}
          </Link>
        </div>
      </div>

      {selected && (
        <ContainerQuoteModal item={selected} onClose={() => setSelected(null)} locale={locale} />
      )}
    </section>
  );
}
