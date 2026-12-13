'use client';

import { useEffect, Suspense } from 'react';
import { useSearchParams, usePathname } from 'next/navigation';
import { onConsentGranted } from '@/lib/consent';

interface Signal {
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  utmTerm: string | null;
  gclid: string | null;
  fbclid: string | null;
  referrer: string;
  pageUrl: string;
  locale: string;
}

// Onay verilmeden önce gelen reklam sinyali yalnızca bellekte tutulur (depolamaya
// yazılmaz). Ziyaretçi sonradan pazarlama çerezlerine onay verirse kaydedilir.
let pendingSignal: Signal | null = null;

function TrackingLogic() {
  const searchParams = useSearchParams();
  const pathname = usePathname();

  useEffect(() => {
    const signal: Signal = {
      utmSource: searchParams.get('utm_source'),
      utmMedium: searchParams.get('utm_medium'),
      utmCampaign: searchParams.get('utm_campaign'),
      utmTerm: searchParams.get('utm_term'),
      gclid: searchParams.get('gclid'),
      fbclid: searchParams.get('fbclid'),
      referrer: document.referrer,
      pageUrl: window.location.href,
      locale: pathname.split('/')[1] ?? 'tr',
    };
    // Reklam sinyali taşıyan ilk sayfa, sonraki sinyalsiz sayfalarla ezilmesin
    if (signal.utmSource || signal.gclid || !pendingSignal) pendingSignal = signal;

    // KVKK: reklam ilişkilendirme kaydı yalnızca pazarlama onayıyla tutulur
    return onConsentGranted('marketing', () => {
      if (pendingSignal) recordSignal(pendingSignal);
      pendingSignal = null;
    });
  }, [searchParams, pathname]);

  return null;
}

function recordSignal({
  utmSource,
  utmMedium,
  utmCampaign,
  utmTerm,
  gclid,
  fbclid,
  referrer,
  pageUrl,
  locale,
}: Signal) {
    try {

      const hasNewUtmSignal = !!(utmSource || gclid);

      const existingTracking = localStorage.getItem('site_tracking_data');
      let trackingData: Record<string, string> = existingTracking ? JSON.parse(existingTracking) : {};

      if (hasNewUtmSignal) {
        // New ad/utm signal: reset to last-touch attribution
        trackingData = {};
        if (utmSource) trackingData.utmSource = utmSource;
        if (utmMedium) trackingData.utmMedium = utmMedium;
        if (utmCampaign) trackingData.utmCampaign = utmCampaign;
        if (utmTerm) trackingData.utmTerm = utmTerm;
        if (gclid) trackingData.gclid = gclid;
        if (fbclid) trackingData.fbclid = fbclid;
        trackingData.originalReferrer = referrer || 'Direct';
        localStorage.setItem('site_tracking_data', JSON.stringify(trackingData));
      } else if (!existingTracking) {
        // First visit with no UTM — record referrer only
        trackingData.originalReferrer = referrer || 'Direct';
        localStorage.setItem('site_tracking_data', JSON.stringify(trackingData));
      }

      // Send page view once per browser session when UTM/gclid is present
      const sessionKey = 'pv_sent';
      const alreadySent = sessionStorage.getItem(sessionKey);
      if (!alreadySent && (utmSource || gclid)) {
        let sessionId = sessionStorage.getItem('pv_session_id');
        if (!sessionId) {
          sessionId = crypto.randomUUID();
          sessionStorage.setItem('pv_session_id', sessionId);
        }

        const payload = {
          sessionId,
          utmSource: utmSource ?? trackingData.utmSource ?? null,
          utmMedium: utmMedium ?? trackingData.utmMedium ?? null,
          utmCampaign: utmCampaign ?? trackingData.utmCampaign ?? null,
          utmTerm: utmTerm ?? trackingData.utmTerm ?? null,
          gclid: gclid ?? trackingData.gclid ?? null,
          fbclid: fbclid ?? trackingData.fbclid ?? null,
          originalReferrer: referrer || trackingData.originalReferrer || 'Direct',
          pageUrl,
          locale,
        };

        fetch('/api/analytics/pageview', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }).then(() => {
          sessionStorage.setItem(sessionKey, '1');
        }).catch(() => {/* silent fail */});
      }
    } catch {
      // Silent fail — tracking must never break UX
    }
}

export function TrackingProvider() {
  return (
    <Suspense fallback={null}>
      <TrackingLogic />
    </Suspense>
  );
}
