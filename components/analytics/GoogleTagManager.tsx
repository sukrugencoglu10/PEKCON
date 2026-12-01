'use client';

import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

const GTM_ID = 'GTM-536W5D89';

declare global {
  interface Window {
    __gtmLoaded?: boolean;
  }
}

export default function GoogleTagManager({ gtmId }: { gtmId?: string }) {
  const id = gtmId || GTM_ID;
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Initialize dataLayer + gtag shim immediately so no early events are ever lost,
  // then load gtm.js on first user interaction or after an idle timeout so it never
  // blocks LCP/TBT during initial page load.
  useEffect(() => {
    if (typeof window === 'undefined') return;

    window.dataLayer = window.dataLayer || [];
    if (!window.gtag) {
      window.gtag = function gtag() {
        // eslint-disable-next-line prefer-rest-params
        window.dataLayer.push(arguments);
      };
    }

    if (window.__gtmLoaded) return;

    const loadGtm = () => {
      if (window.__gtmLoaded) return;
      window.__gtmLoaded = true;
      cleanup();

      window.dataLayer.push({
        'gtm.start': new Date().getTime(),
        event: 'gtm.js',
      });

      const script = document.createElement('script');
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtm.js?id=${id}`;
      document.head.appendChild(script);
    };

    const events: (keyof WindowEventMap)[] = ['pointerdown', 'keydown', 'scroll', 'touchstart'];
    events.forEach((ev) => window.addEventListener(ev, loadGtm, { passive: true, once: true }));

    // Fallback: load after 5s if user hasn't interacted yet (ensures analytics still records passive visits)
    const timer = window.setTimeout(loadGtm, 5000);

    function cleanup() {
      window.clearTimeout(timer);
      events.forEach((ev) => window.removeEventListener(ev, loadGtm));
    }

    return cleanup;
  }, [id]);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.dataLayer) {
      window.dataLayer.push({
        event: 'page_view',
        page_path: pathname,
        page_search: searchParams.toString(),
      });
    }
  }, [pathname, searchParams]);

  return null;
}
