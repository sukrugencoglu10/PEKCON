'use client';

import { useEffect, useId, useState } from 'react';
import Link from 'next/link';
import { Cookie } from 'lucide-react';
import { LEGAL_PATHS } from '@/lib/legal';
import { OPEN_CONSENT_EVENT, readConsent, saveConsent } from '@/lib/consent';

const TEXT = {
  tr: {
    title: 'Çerez tercihleriniz',
    body: 'Sitemizin çalışması için zorunlu çerezler kullanıyoruz. Onay verirseniz, siteyi geliştirmek için analiz çerezlerini ve reklamlarımızın etkinliğini ölçmek için pazarlama çerezlerini de kullanırız.',
    policy: 'Çerez Politikası',
    accept: 'Tümünü Kabul Et',
    reject: 'Tümünü Reddet',
    prefs: 'Tercihleri Yönet',
    save: 'Seçimi Kaydet',
    necessary: 'Zorunlu',
    necessaryDesc: 'Sitenin çalışması ve tercihlerinizin hatırlanması için gereklidir.',
    alwaysOn: 'Her zaman açık',
    analytics: 'Analiz',
    analyticsDesc: 'Google Analytics ve Microsoft Clarity ile sitenin nasıl kullanıldığını ölçer.',
    marketing: 'Pazarlama',
    marketingDesc: 'Google Ads ve Meta reklamlarının etkinliğini ölçer, geldiğiniz reklamı teklif talebinizle ilişkilendirir.',
  },
  en: {
    title: 'Your cookie preferences',
    body: 'We use essential cookies to make our site work. With your consent, we also use analytics cookies to improve the site and marketing cookies to measure the effectiveness of our ads.',
    policy: 'Cookie Policy',
    accept: 'Accept All',
    reject: 'Reject All',
    prefs: 'Manage Preferences',
    save: 'Save Choices',
    necessary: 'Essential',
    necessaryDesc: 'Required for the site to work and to remember your choices.',
    alwaysOn: 'Always on',
    analytics: 'Analytics',
    analyticsDesc: 'Measures how the site is used with Google Analytics and Microsoft Clarity.',
    marketing: 'Marketing',
    marketingDesc: 'Measures Google Ads and Meta ad performance and links the ad you came from to your quote request.',
  },
};

function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description: string;
}) {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <div>
        <label htmlFor={id} className="text-sm font-semibold text-dark-900 cursor-pointer">
          {label}
        </label>
        <p id={`${id}-d`} className="text-xs text-gray-600 mt-0.5 leading-relaxed">
          {description}
        </p>
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-describedby={`${id}-d`}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 inline-flex h-6 w-11 flex-shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 ${
          checked ? 'bg-primary-600' : 'bg-gray-300'
        }`}
      >
        <span
          aria-hidden="true"
          className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0.5'
          }`}
        />
      </button>
    </div>
  );
}

export default function CookieConsent({ locale = 'tr' }: { locale?: string }) {
  const lang = locale === 'en' ? 'en' : 'tr';
  const t = TEXT[lang];
  const titleId = useId();

  const [open, setOpen] = useState(false);
  const [showPrefs, setShowPrefs] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    if (!readConsent()) setOpen(true);

    const openPrefs = () => {
      const current = readConsent();
      setAnalytics(current?.analytics ?? false);
      setMarketing(current?.marketing ?? false);
      setShowPrefs(true);
      setOpen(true);
    };
    window.addEventListener(OPEN_CONSENT_EVENT, openPrefs);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, openPrefs);
  }, []);

  const decide = (choice: { analytics: boolean; marketing: boolean }) => {
    saveConsent(choice);
    setOpen(false);
    setShowPrefs(false);
  };

  if (!open) return null;

  const btn =
    'flex-1 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2';

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby={titleId}
      className="fixed inset-x-0 bottom-0 z-[70] p-3 sm:p-4 sm:left-4 sm:right-auto sm:bottom-4 sm:max-w-md pb-[max(0.75rem,env(safe-area-inset-bottom))]"
    >
      <div className="rounded-2xl border border-gray-200 bg-white shadow-[0_10px_40px_rgba(0,0,0,0.18)] p-4 sm:p-5">
        <div className="flex items-center gap-2 mb-2">
          <Cookie size={18} className="text-primary-600 flex-shrink-0" aria-hidden="true" />
          <h2 id={titleId} className="text-base font-bold text-dark-900">
            {t.title}
          </h2>
        </div>

        <p className="text-[13px] leading-relaxed text-gray-700">
          {t.body}{' '}
          <Link href={LEGAL_PATHS.cookies[lang]} className="text-primary-700 underline hover:text-primary-800">
            {t.policy}
          </Link>
        </p>

        {showPrefs && (
          <div className="mt-3 divide-y divide-gray-100 border-y border-gray-100">
            <div className="flex items-start justify-between gap-4 py-3">
              <div>
                <p className="text-sm font-semibold text-dark-900">{t.necessary}</p>
                <p className="text-xs text-gray-600 mt-0.5 leading-relaxed">{t.necessaryDesc}</p>
              </div>
              <span className="mt-0.5 text-xs font-medium text-gray-500 whitespace-nowrap">{t.alwaysOn}</span>
            </div>
            <Toggle checked={analytics} onChange={setAnalytics} label={t.analytics} description={t.analyticsDesc} />
            <Toggle checked={marketing} onChange={setMarketing} label={t.marketing} description={t.marketingDesc} />
          </div>
        )}

        {/* "Reddet" ve "Kabul Et" aynı boyut ve görünürlükte (KVKK Çerez Rehberi: yönlendirici tasarım yok) */}
        <div className="mt-4 flex flex-col gap-2">
          <div className="flex gap-2">
            <button type="button" onClick={() => decide({ analytics: false, marketing: false })} className={`${btn} bg-dark-900 text-white hover:bg-dark-800`}>
              {t.reject}
            </button>
            <button type="button" onClick={() => decide({ analytics: true, marketing: true })} className={`${btn} bg-dark-900 text-white hover:bg-dark-800`}>
              {t.accept}
            </button>
          </div>
          {showPrefs ? (
            <button type="button" onClick={() => decide({ analytics, marketing })} className={`${btn} border border-gray-300 text-dark-900 hover:bg-gray-50`}>
              {t.save}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowPrefs(true)}
              className="self-center text-sm font-medium text-primary-700 underline underline-offset-2 hover:text-primary-800 py-1"
            >
              {t.prefs}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
