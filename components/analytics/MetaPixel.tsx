'use client';

import { useEffect } from 'react';
import { CONSENT_EVENT, onConsentGranted, type ConsentState } from '@/lib/consent';

const PIXEL_ID = process.env.NEXT_PUBLIC_FACEBOOK_PIXEL_ID;

export default function MetaPixel() {
  useEffect(() => {
    if (!PIXEL_ID || typeof window === 'undefined') return;
    if ((window as unknown as { __fbPixelLoaded?: boolean }).__fbPixelLoaded) return;

    const loadPixel = () => {
      const w = window as unknown as Record<string, unknown>;
      if (w.__fbPixelLoaded) return;
      w.__fbPixelLoaded = true;
      cleanup();

      /* eslint-disable @typescript-eslint/no-explicit-any */
      const f = window as any;
      if (!f.fbq) {
        const n: any = function () {
          // eslint-disable-next-line prefer-rest-params
          n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
        };
        if (!f._fbq) f._fbq = n;
        n.push = n;
        n.loaded = true;
        n.version = '2.0';
        n.queue = [];
        f.fbq = n;
      }
      /* eslint-enable @typescript-eslint/no-explicit-any */

      const script = document.createElement('script');
      script.async = true;
      script.src = 'https://connect.facebook.net/en_US/fbevents.js';
      document.head.appendChild(script);

      f.fbq('init', PIXEL_ID);
      f.fbq('track', 'PageView');
    };

    const events: (keyof WindowEventMap)[] = ['pointerdown', 'keydown', 'scroll', 'touchstart'];
    let timer: number | undefined;

    function cleanup() {
      window.clearTimeout(timer);
      events.forEach((ev) => window.removeEventListener(ev, loadPixel));
    }

    // KVKK: Pixel yalnızca pazarlama çerezlerine onay verildikten sonra yüklenir
    const stopWaiting = onConsentGranted('marketing', () => {
      events.forEach((ev) => window.addEventListener(ev, loadPixel, { passive: true, once: true }));
      timer = window.setTimeout(loadPixel, 5500);
    });

    // Onay sonradan geri çekilirse Pixel'in veri göndermesini durdur
    const onChange = (e: Event) => {
      const f = window as unknown as { fbq?: (...args: unknown[]) => void };
      if (typeof f.fbq !== 'function') return;
      f.fbq('consent', (e as CustomEvent<ConsentState>).detail?.marketing ? 'grant' : 'revoke');
    };
    window.addEventListener(CONSENT_EVENT, onChange);

    return () => {
      stopWaiting();
      cleanup();
      window.removeEventListener(CONSENT_EVENT, onChange);
    };
  }, []);

  if (!PIXEL_ID) return null;

  return (
    <noscript>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        height="1"
        width="1"
        style={{ display: 'none' }}
        src={`https://www.facebook.com/tr?id=${PIXEL_ID}&ev=PageView&noscript=1`}
        alt=""
      />
    </noscript>
  );
}
