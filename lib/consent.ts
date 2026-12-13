/**
 * Çerez onayı (KVKK) + Google Consent Mode v2.
 *
 * - Varsayılan: analiz ve pazarlama KAPALI. Varsayılan komut, GTM yüklenmeden önce
 *   layout'taki satır içi script ile (CONSENT_DEFAULT_SCRIPT) gönderilir.
 * - Ziyaretçinin seçimi localStorage'da tutulur; GA4 / Google Ads etiketleri
 *   Consent Mode sayesinde seçime kendiliğinden uyar.
 * - Meta Pixel, Meta CAPI ve site içi reklam ilişkilendirmesi (site_tracking_data)
 *   yalnızca pazarlama onayıyla çalışır.
 * - GTM içinde Consent Mode'u kendiliğinden tanımayan etiketler (ör. Microsoft
 *   Clarity) için GTM'de "Ek izin gerektir" ayarı yapılmalıdır.
 */

export const CONSENT_STORAGE_KEY = 'pekcon_consent';
export const CONSENT_VERSION = 1;
/** Seçim değiştiğinde window üzerinde yayınlanır (detail: ConsentState). */
export const CONSENT_EVENT = 'pekcon-consent-change';
/** Footer'daki "Çerez Tercihleri" bağlantısı paneli bu olayla açar. */
export const OPEN_CONSENT_EVENT = 'pekcon-open-consent';

export interface ConsentState {
  analytics: boolean;
  marketing: boolean;
  /** Seçimin yapıldığı zaman (ms) */
  ts: number;
  v: number;
}

export function readConsent(): ConsentState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ConsentState;
    if (parsed?.v !== CONSENT_VERSION) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function hasConsent(category: 'analytics' | 'marketing'): boolean {
  return readConsent()?.[category] === true;
}

function consentModeFields(c: Pick<ConsentState, 'analytics' | 'marketing'>) {
  const ad = c.marketing ? 'granted' : 'denied';
  return {
    analytics_storage: c.analytics ? 'granted' : 'denied',
    ad_storage: ad,
    ad_user_data: ad,
    ad_personalization: ad,
  };
}

export function saveConsent(choice: Pick<ConsentState, 'analytics' | 'marketing'>): ConsentState {
  const state: ConsentState = { ...choice, ts: Date.now(), v: CONSENT_VERSION };
  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* ignore */
  }

  window.dataLayer = window.dataLayer || [];
  if (!window.gtag) {
    window.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer.push(arguments as unknown as Record<string, unknown>);
    };
  }
  window.gtag('consent', 'update', consentModeFields(state));
  window.dataLayer.push({
    event: 'consent_update',
    consent_analytics: state.analytics,
    consent_marketing: state.marketing,
  });

  // Onay geri çekildiyse sitenin kendi pazarlama kaydını sil
  if (!state.marketing) {
    try {
      localStorage.removeItem('site_tracking_data');
    } catch {
      /* ignore */
    }
  }

  window.dispatchEvent(new CustomEvent<ConsentState>(CONSENT_EVENT, { detail: state }));
  return state;
}

/** Callback'i şimdi (onay varsa) ya da onay verildiği anda bir kez çalıştırır. */
export function onConsentGranted(category: 'analytics' | 'marketing', cb: () => void): () => void {
  if (hasConsent(category)) {
    cb();
    return () => {};
  }
  const handler = (e: Event) => {
    if ((e as CustomEvent<ConsentState>).detail?.[category]) {
      window.removeEventListener(CONSENT_EVENT, handler);
      cb();
    }
  };
  window.addEventListener(CONSENT_EVENT, handler);
  return () => window.removeEventListener(CONSENT_EVENT, handler);
}

export function openConsentPreferences() {
  window.dispatchEvent(new Event(OPEN_CONSENT_EVENT));
}

/**
 * <head> içinde, her şeyden önce çalışan satır içi script: Consent Mode v2
 * varsayılanını "reddedildi" olarak ayarlar, kayıtlı seçim varsa hemen günceller.
 */
export const CONSENT_DEFAULT_SCRIPT = `
window.dataLayer=window.dataLayer||[];
function gtag(){dataLayer.push(arguments);}
window.gtag=window.gtag||gtag;
gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',functionality_storage:'granted',security_storage:'granted',wait_for_update:500});
gtag('set','ads_data_redaction',true);
gtag('set','url_passthrough',true);
try{var c=JSON.parse(localStorage.getItem('${CONSENT_STORAGE_KEY}'));
if(c&&c.v===${CONSENT_VERSION}){var a=c.marketing?'granted':'denied';
gtag('consent','update',{analytics_storage:c.analytics?'granted':'denied',ad_storage:a,ad_user_data:a,ad_personalization:a});}}catch(e){}
`.trim();
