'use client';

import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { Locale } from '@/lib/i18n';
import { STICKY_BAR_EVENT } from '@/components/home/StickyQuoteBar';

const WA_SVG_PATH =
  'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z';

const BASE_OFFSET = 24;
const GAP_ABOVE_BAR = 16;

export default function FloatingStockWhatsAppCard({
  locale,
  desktopOnly = false,
}: {
  locale: Locale;
  desktopOnly?: boolean;
}) {
  const [dismissed, setDismissed] = useState(false);
  const [barHeight, setBarHeight] = useState(0);

  useEffect(() => {
    const onChange = (e: Event) => {
      setBarHeight((e as CustomEvent<{ height: number }>).detail?.height ?? 0);
    };
    window.addEventListener(STICKY_BAR_EVENT, onChange);
    setBarHeight((window as unknown as { __stickyBarHeight?: number }).__stickyBarHeight ?? 0);
    return () => window.removeEventListener(STICKY_BAR_EVENT, onChange);
  }, []);

  if (dismissed) return null;

  const isTr = locale === 'tr';
  const waHref = `https://wa.me/905427179357?text=${encodeURIComponent(
    isTr
      ? 'Merhaba, güncel konteyner fotoğrafları ve fiyatları hakkında bilgi almak istiyorum.'
      : 'Hello, I would like to get the latest container photos and prices.'
  )}`;

  const shiftY = barHeight > 0 ? barHeight + GAP_ABOVE_BAR - BASE_OFFSET : 0;

  return (
    <aside
      aria-label={isTr ? 'Güncel stok ve WhatsApp bilgisi' : 'Live stock and WhatsApp info'}
      className={`${desktopOnly ? 'hidden lg:block ' : ''}fixed left-4 sm:left-auto sm:right-6 bottom-6 sm:bottom-[104px] z-40 w-[calc(100vw-6.5rem)] sm:w-[330px] max-w-[330px] transition-transform duration-300 ease-out animate-fade-in`}
      style={{
        transform: shiftY > 0 ? `translateY(-${shiftY}px)` : undefined,
      }}
    >
      <div className="relative rounded-2xl bg-white/95 backdrop-blur-md border border-green-200 shadow-2xl p-4">
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label={isTr ? 'Kapat' : 'Close'}
          className="absolute top-2.5 right-2.5 p-1 rounded-full text-gray-500 hover:text-gray-800 hover:bg-gray-100 transition-colors"
        >
          <X size={16} aria-hidden="true" />
        </button>

        <div className="inline-flex items-center gap-1.5 rounded-full bg-green-100 text-green-800 text-[11px] font-bold px-2.5 py-0.5 mb-2">
          <span className="w-1.5 h-1.5 rounded-full bg-green-600 animate-pulse" aria-hidden="true" />
          {isTr ? 'Stoklarımız anlık değişiyor' : 'Live stock updates'}
        </div>

        <p className="text-xs sm:text-[13px] text-dark-800 leading-relaxed mb-3 pr-4">
          {isTr
            ? 'Güncel konteyner fotoğrafları ve fiyat bilgisi için bizimle WhatsApp iletişim hattımızdan hemen iletişime geçebilirsiniz.'
            : 'For the latest container photos and pricing, contact us right away on our WhatsApp line.'}
        </p>

        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-green-700 hover:bg-green-800 text-white font-semibold text-sm px-4 py-2.5 shadow-sm transition-colors"
        >
          <svg viewBox="0 0 24 24" className="w-4 h-4 flex-shrink-0" fill="currentColor" aria-hidden="true">
            <path d={WA_SVG_PATH} />
          </svg>
          <span>{isTr ? "WhatsApp'tan Yazın" : 'Message on WhatsApp'}</span>
        </a>
      </div>
    </aside>
  );
}
