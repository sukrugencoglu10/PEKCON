'use client';

import dynamic from 'next/dynamic';
import { Suspense } from 'react';
import type { Locale } from '@/lib/i18n';

const GoogleTagManager = dynamic(() => import('@/components/analytics/GoogleTagManager'), { ssr: false });
const MetaPixel = dynamic(() => import('@/components/analytics/MetaPixel'), { ssr: false });
const AnalyticsEvents = dynamic(() => import('@/components/analytics/AnalyticsEvents'), { ssr: false });
const TrackingProvider = dynamic(
  () => import('@/components/TrackingProvider').then((m) => m.TrackingProvider),
  { ssr: false }
);
const ExitIntentPopup = dynamic(() => import('@/components/widgets/ExitIntentPopup'), { ssr: false });
const ChatWidget = dynamic(() => import('@/components/widgets/ChatWidget'), { ssr: false });
const CookieConsent = dynamic(() => import('@/components/widgets/CookieConsent'), { ssr: false });

export default function DeferredWidgets({ locale }: { locale: Locale }) {
  return (
    <>
      <Suspense fallback={null}>
        <GoogleTagManager gtmId="GTM-536W5D89" />
        <MetaPixel />
        <AnalyticsEvents />
        <TrackingProvider />
      </Suspense>
      <ExitIntentPopup locale={locale} />
      <ChatWidget />
      <CookieConsent locale={locale} />
    </>
  );
}
