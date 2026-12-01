'use client';

import { useEffect } from 'react';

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
    events.forEach((ev) => window.addEventListener(ev, loadPixel, { passive: true, once: true }));
    const timer = window.setTimeout(loadPixel, 5500);

    function cleanup() {
      window.clearTimeout(timer);
      events.forEach((ev) => window.removeEventListener(ev, loadPixel));
    }

    return cleanup;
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
