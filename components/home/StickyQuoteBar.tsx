'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { X, FileText, Package, Phone } from 'lucide-react';
import { trackStickyBarEvent } from '@/lib/gtm';
import { readClientCookie } from '@/lib/ab-tracking';
import { AB_STICKY_BAR_COOKIE } from '@/lib/ab-constants';
import type { StickyBarVariant } from '@/lib/ab-constants';

const PHONE_HREF = 'tel:+902122979758';
const WA_SVG_PATH =
  'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z';
const DISMISS_KEY = 'stickyBarDismissed';
const SCROLL_THRESHOLD = 500;
const MOBILE_QUERY = '(max-width: 639px)';
export const STICKY_BAR_EVENT = 'sticky-quote-bar-change';

export default function StickyQuoteBar({ locale }: { locale: string }) {
  const [scrolled, setScrolled] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [variant, setVariant] = useState<StickyBarVariant>('control');
  const [salesWordIdx, setSalesWordIdx] = useState(0);
  const pathname = usePathname();

  const cleanPath = pathname?.replace(/\/$/, '') ?? '';
  const isQuotePage = !!pathname && (pathname.includes('teklif-al') || pathname.includes('/quote'));
  const isContainersPage =
    cleanPath === '/tr/konteynerler' ||
    cleanPath === '/en/containers' ||
    cleanPath === '/en/konteynerler';

  const texts = {
    tr: {
      label: 'Konteyner ihtiyacınız mı var?',
      sub: 'Hemen arayın veya hızlı teklif alın',
      call: 'Hemen Ara',
      quote: 'Teklif Al',
      quoteHref: '/tr/teklif-al',
      sales: 'Satılık Konteyner',
      salesHref: '/tr/satilik-konteyner',
    },
    en: {
      label: 'Need a container?',
      sub: 'Call now or get a quick quote',
      call: 'Call Now',
      quote: 'Get Quote',
      quoteHref: '/en/quote',
      sales: 'Containers for Sale',
      salesHref: '/en/containers-for-sale',
    },
  };

  const t = texts[locale as keyof typeof texts] ?? texts.tr;
  const showSalesMidBtn = isMobile && isContainersPage;
  const isCompactThree = variant === 'whatsapp-bar' || showSalesMidBtn;
  const salesWords = locale === 'en' ? ['For Sale', 'Containers'] : ['Satılık', 'Konteyner'];

  useEffect(() => {
    if (!showSalesMidBtn || typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => {
      setSalesWordIdx((i) => (i + 1) % 2);
    }, 2400);
    return () => clearInterval(id);
  }, [showSalesMidBtn]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      if (sessionStorage.getItem(DISMISS_KEY) === '1') setDismissed(true);
    } catch {}

    const cookieVariant = readClientCookie(AB_STICKY_BAR_COOKIE);
    if (cookieVariant === 'whatsapp-bar') setVariant('whatsapp-bar');

    const mq = window.matchMedia(MOBILE_QUERY);
    const syncMobile = () => setIsMobile(mq.matches);
    syncMobile();
    mq.addEventListener('change', syncMobile);
    return () => mq.removeEventListener('change', syncMobile);
  }, []);

  useEffect(() => {
    if (isQuotePage) return;
    const handleScroll = () => setScrolled(window.scrollY > SCROLL_THRESHOLD);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isQuotePage]);

  const shown = !isQuotePage && (isMobile || (scrolled && !dismissed));

  const impressionFiredRef = useRef(false);
  useEffect(() => {
    if (shown) {
      // Test #3 sonlandı (09.12.2026); maruz kalma kaydı artık gönderilmiyor.
      if (!impressionFiredRef.current) {
        impressionFiredRef.current = true;
        trackStickyBarEvent('impression', locale);
      }
    }
  }, [shown, locale, variant]);

  const barRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const publish = () => {
      const height = shown ? barRef.current?.offsetHeight ?? 64 : 0;
      (window as unknown as { __stickyBarHeight?: number }).__stickyBarHeight = height;
      window.dispatchEvent(new CustomEvent(STICKY_BAR_EVENT, { detail: { height } }));
    };

    const id = requestAnimationFrame(publish);
    const el = barRef.current;
    let observer: ResizeObserver | undefined;
    if (shown && el && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(publish);
      observer.observe(el);
    }
    return () => {
      cancelAnimationFrame(id);
      observer?.disconnect();
    };
  }, [shown, isMobile]);

  useEffect(() => {
    return () => {
      (window as unknown as { __stickyBarHeight?: number }).__stickyBarHeight = 0;
      window.dispatchEvent(new CustomEvent(STICKY_BAR_EVENT, { detail: { height: 0 } }));
    };
  }, []);

  const handleDismiss = () => {
    trackStickyBarEvent('dismiss', locale);
    setDismissed(true);
    try {
      sessionStorage.setItem(DISMISS_KEY, '1');
    } catch {}
  };

  if (isQuotePage) return null;

  return (
    <>
      <div aria-hidden="true" className="h-[72px] sm:hidden" />

      <div
        ref={barRef}
        aria-hidden={!shown}
        className={`fixed bottom-0 left-0 right-0 z-40 pb-[env(safe-area-inset-bottom)] transition-transform duration-300 ease-out sm:bg-white sm:border-t sm:border-gray-200 sm:shadow-[0_-10px_40px_rgba(0,0,0,0.08)] ${
          shown
            ? 'translate-y-0 opacity-100 pointer-events-none sm:pointer-events-auto'
            : 'translate-y-full opacity-0 pointer-events-none'
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2.5 sm:py-3 flex items-center gap-3">
          {/* İkon + Metin (yalnızca masaüstü/tablet) */}
          <div className="hidden sm:flex items-center gap-2.5 flex-1 min-w-0">
            <div className="flex-shrink-0 w-9 h-9 rounded-lg bg-primary-50 flex items-center justify-center">
              <Package size={18} className="text-primary-600" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-slate-900 font-bold text-sm leading-tight truncate">{t.label}</p>
              <p className="text-slate-600 text-xs leading-tight truncate">{t.sub}</p>
            </div>
          </div>

          {/* Butonlar */}
          <div className="flex flex-1 sm:flex-none items-center gap-2 sm:flex-shrink-0">
            {variant === 'whatsapp-bar' && (
              <a
                href={`https://wa.me/905427179357?text=${encodeURIComponent(
                  locale === 'en'
                    ? 'Hello, I would like to get information about containers.'
                    : 'Merhaba, konteyner hakkında bilgi almak istiyorum.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                data-cta-location="sticky_bar_whatsapp"
                tabIndex={shown ? 0 : -1}
                className="pointer-events-auto shadow-lg shadow-black/30 sm:shadow-none flex-1 sm:flex-none flex items-center justify-center gap-1.5 sm:gap-2 bg-green-700 hover:bg-green-800 text-white font-semibold text-[13px] sm:text-sm px-2.5 sm:px-4 py-3 sm:py-2 rounded-xl sm:rounded-lg transition-colors duration-150 whitespace-nowrap"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 flex-shrink-0" fill="currentColor" aria-hidden="true">
                  <path d={WA_SVG_PATH} />
                </svg>
                <span>WhatsApp</span>
              </a>
            )}

            <a
              href={PHONE_HREF}
              data-cta-location="sticky_bar"
              tabIndex={shown ? 0 : -1}
              className={`pointer-events-auto shadow-lg shadow-black/30 sm:shadow-none flex-1 sm:flex-none flex items-center justify-center gap-1.5 sm:gap-2 bg-secondary-500 hover:bg-secondary-600 text-white font-semibold py-3 sm:py-2 rounded-xl sm:rounded-lg transition-colors duration-150 whitespace-nowrap ${
                isCompactThree ? 'text-[13px] sm:text-sm px-2.5 sm:px-4' : 'text-[15px] sm:text-sm px-3 sm:px-4'
              }`}
            >
              <Phone size={16} className="sm:w-4 sm:h-4 flex-shrink-0" aria-hidden="true" />
              <span>{isCompactThree ? (locale === 'en' ? 'Call' : 'Ara') : t.call}</span>
            </a>

            {showSalesMidBtn && (
              <a
                href={t.salesHref}
                data-cta-location="sticky_bar_sales"
                tabIndex={shown ? 0 : -1}
                onClick={() => trackStickyBarEvent('cta_click', locale)}
                aria-label={t.sales}
                className="pointer-events-auto shadow-lg shadow-black/30 flex-1 flex items-center justify-center gap-1.5 bg-white hover:bg-gray-50 border-2 border-secondary-500 text-primary-600 font-bold text-[13px] px-2.5 py-[10px] rounded-xl transition-colors duration-150 whitespace-nowrap"
              >
                <Package size={16} className="flex-shrink-0" aria-hidden="true" />
                <span className="relative inline-flex h-[18px] overflow-hidden items-start">
                  <span
                    className="flex flex-col transition-transform duration-300 ease-out"
                    style={{ transform: `translateY(-${salesWordIdx * 18}px)` }}
                  >
                    {salesWords.map((word) => (
                      <span key={word} className="h-[18px] leading-[18px] text-center">
                        {word}
                      </span>
                    ))}
                  </span>
                </span>
              </a>
            )}

            <a
              href={t.quoteHref}
              data-cta-location="sticky_bar"
              tabIndex={shown ? 0 : -1}
              onClick={() => trackStickyBarEvent('cta_click', locale)}
              className={`pointer-events-auto shadow-lg shadow-black/30 sm:shadow-none flex-1 sm:flex-none flex items-center justify-center gap-1.5 sm:gap-2 bg-primary-600 hover:bg-primary-700 text-white font-semibold py-3 sm:py-2 rounded-xl sm:rounded-lg transition-colors duration-150 whitespace-nowrap ${
                isCompactThree ? 'text-[13px] sm:text-sm px-2.5 sm:px-4' : 'text-[15px] sm:text-sm px-3 sm:px-4'
              }`}
            >
              <FileText size={16} className="sm:w-4 sm:h-4 flex-shrink-0" aria-hidden="true" />
              <span>{t.quote}</span>
            </a>

            <button
              type="button"
              onClick={handleDismiss}
              aria-label={locale === 'en' ? 'Close' : 'Kapat'}
              tabIndex={shown ? 0 : -1}
              className="hidden sm:flex items-center justify-center w-8 h-8 rounded-lg text-gray-600 hover:text-gray-800 hover:bg-gray-100 transition-colors duration-150 ml-1"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
