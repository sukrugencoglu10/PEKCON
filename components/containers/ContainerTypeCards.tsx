'use client';

import { useState, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, Images } from 'lucide-react';
import type { Locale } from '@/lib/i18n';
import type { ContainerModalItem } from './ContainerQuoteModal';

const ContainerQuoteModal = dynamic(() => import('./ContainerQuoteModal'), { ssr: false });

export type ContainerTypeCard = {
  icon: ReactNode;
  name: string;
  desc: string;
  image?: string;
  images?: string[];
  type?: string;
};

export default function ContainerTypeCards({ types, locale }: { types: ContainerTypeCard[]; locale: Locale }) {
  const [selected, setSelected] = useState<ContainerModalItem | null>(null);
  const [slideIndexes, setSlideIndexes] = useState<Record<string, number>>({});

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {types.map((t, cardIdx) => {
          const gallery = t.images && t.images.length > 0 ? t.images : t.image ? [t.image] : [];
          const activeIdx = gallery.length > 0 ? (slideIndexes[t.name] ?? 0) % gallery.length : 0;
          const activeSrc = gallery[activeIdx];
          const isOrphanLast = cardIdx === types.length - 1 && types.length % 3 === 1;

          const open = () =>
            setSelected({
              name: t.name,
              image: activeSrc,
              images: gallery.length > 0 ? gallery : undefined,
              initialIndex: activeIdx,
              type: t.type,
              desc: t.desc,
            });

          const stepSlide = (delta: number) => {
            setSlideIndexes((prev) => ({
              ...prev,
              [t.name]: ((prev[t.name] ?? 0) + delta + gallery.length) % gallery.length,
            }));
          };

          return (
            <article
              key={t.name}
              onClick={open}
              className={`group bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-lg hover:border-primary-300 transition-all p-5 cursor-pointer flex flex-col ${
                isOrphanLast ? 'lg:col-start-2' : ''
              }`}
            >
              {activeSrc && (
                <div className="relative w-full aspect-[16/10] mb-4 rounded-xl overflow-hidden bg-gray-100">
                  <Image
                    src={activeSrc}
                    alt={t.name}
                    fill
                    quality={75}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 380px"
                    className="object-cover"
                  />

                  {gallery.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          stepSlide(-1);
                        }}
                        aria-label={locale === 'tr' ? 'Önceki fotoğraf' : 'Previous photo'}
                        className="absolute left-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/60 hover:bg-black/80 text-white transition-opacity sm:opacity-0 sm:group-hover:opacity-100"
                      >
                        <ChevronLeft size={16} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          stepSlide(1);
                        }}
                        aria-label={locale === 'tr' ? 'Sonraki fotoğraf' : 'Next photo'}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/60 hover:bg-black/80 text-white transition-opacity sm:opacity-0 sm:group-hover:opacity-100"
                      >
                        <ChevronRight size={16} aria-hidden="true" />
                      </button>
                      <span className="absolute top-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/70 text-white text-[11px] font-semibold">
                        <Images size={11} aria-hidden="true" />
                        {activeIdx + 1}/{gallery.length}
                      </span>
                      <div className="absolute bottom-1 inset-x-0 flex items-center justify-center gap-0.5">
                        {gallery.map((_, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSlideIndexes((prev) => ({ ...prev, [t.name]: idx }));
                            }}
                            aria-label={`${idx + 1}. fotoğraf`}
                            className="p-2 flex items-center justify-center"
                          >
                            <span
                              className={`block h-1.5 rounded-full transition-all ${
                                idx === activeIdx ? 'w-4 bg-white' : 'w-1.5 bg-white/60 hover:bg-white/90'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}

              <div className="flex items-center gap-3 mb-2">
                <span className="flex-shrink-0 w-11 h-11 rounded-xl bg-primary-50 flex items-center justify-center" aria-hidden="true">
                  {t.icon}
                </span>
                <h3 className="font-bold text-dark-900 text-lg">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      open();
                    }}
                    className="text-left hover:text-primary-600 transition-colors focus:outline-none focus-visible:underline"
                  >
                    {t.name}
                  </button>
                </h3>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed flex-grow">{t.desc}</p>
              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-sm font-semibold text-primary-600 group-hover:text-secondary-500 transition-colors">
                <span>{locale === 'tr' ? 'İncele & Fiyat Al' : 'View & Get Price'}</span>
                <ChevronRight size={16} aria-hidden="true" className="group-hover:translate-x-1 transition-transform" />
              </div>
            </article>
          );
        })}
      </div>

      {selected && (
        <ContainerQuoteModal item={selected} onClose={() => setSelected(null)} locale={locale} />
      )}
    </>
  );
}
