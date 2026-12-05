'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { X, FileText, Package, Phone } from 'lucide-react';
import { trackStickyBarEvent } from '@/lib/gtm';

const PHONE_HREF = 'tel:+902122979758';
const DISMISS_KEY = 'stickyBarDismissed';
const SCROLL_THRESHOLD = 500;
const MOBILE_QUERY = '(max-width: 639px)';
export const STICKY_BAR_EVENT = 'sticky-quote-bar-change';

export default function StickyQuoteBar({ locale }: { locale: string }) {
  const [scrolled, setScrolled] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const pathname = usePathname();

  const isQuotePage = !!pathname && (pathname.includes('teklif-al') || pathname.includes('/quote'));

  const texts = {
    tr: {
      label: 'Konteyner ihtiyacınız mı var?',
      sub: 'Hemen arayın veya hızlı teklif alın',
      call: 'Hemen Ara',
      quote: 'Teklif Al',
      quoteHref: '/tr/teklif-al',
    },
    en: {
      label: 'Need a container?',
      sub: 'Call now or get a quick quote',
      call: 'Call Now',
      quote: 'Get Quote',
      quoteHref: '/en/quote',
    },
  };

  const t = texts[locale as keyof typeof texts] ?? texts.tr;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      if (sessionStorage.getItem(DISMISS_KEY) === '1') setDismissed(true);
    } catch {}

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
    if (shown && !impressionFiredRef.current) {
      impressionFiredRef.current = true;
      trackStickyBarEvent('impression', locale);
    }
  }, [shown, locale]);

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
            <a
              href={PHONE_HREF}
              data-cta-location="sticky_bar"
              tabIndex={shown ? 0 : -1}
              className="pointer-events-auto shadow-lg shadow-black/30 sm:shadow-none flex-1 sm:flex-none flex items-center justify-center gap-2 bg-secondary-500 hover:bg-secondary-600 text-white font-semibold text-[15px] sm:text-sm px-3 sm:px-4 py-3 sm:py-2 rounded-xl sm:rounded-lg transition-colors duration-150"
            >
              <Phone size={18} className="sm:w-4 sm:h-4" aria-hidden="true" />
              <span>{t.call}</span>
            </a>

            <a
              href={t.quoteHref}
              data-cta-location="sticky_bar"
              tabIndex={shown ? 0 : -1}
              onClick={() => trackStickyBarEvent('cta_click', locale)}
              className="pointer-events-auto shadow-lg shadow-black/30 sm:shadow-none flex-1 sm:flex-none flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-semibold text-[15px] sm:text-sm px-3 sm:px-4 py-3 sm:py-2 rounded-xl sm:rounded-lg transition-colors duration-150"
            >
              <FileText size={18} className="sm:w-4 sm:h-4" aria-hidden="true" />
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
