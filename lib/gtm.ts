/**
 * Google Tag / Google Ads Tracking Library
 * Centralized event tracking for PEKCON website
 */

// GTM'de bu olaylar için G-09MSN7JYJ8'e giden bir GA4 Event etiketi var.
// Bunları ayrıca gtag ile göndermek GA4'te çift sayım yaratır (ve form_submit
// için e-posta/telefonu GA4'e parametre olarak sızdırır), bu yüzden yalnızca
// dataLayer'a itilirler. GTM'de yeni GA4 etiketi eklenirse buraya da ekleyin.
//   whatsapp_click → GA4 - WhatsApp Click
//   form_submit    → GA4 - Generate Lead (Main Site)  (GA4'e generate_lead olarak)
//   generate_lead  → form_submit üzerinden zaten gidiyor; doğrudan göndermek çift sayar
//   cta_click / form_abandoned / scroll_depth → aynı adlı GA4 etiketleri
//   add_to_cart    → artık gönderilmiyor (form gönderimini çift sayıyordu);
//                    GTM'deki "GA4 - Add to Cart" etiketi kaldırılabilir
//   phone_click    → GA4 - Phone Click + Google Ads telefon dönüşümü
//   form_started   → GA4 - Form Started
const GTM_HANDLED_EVENTS = new Set([
  'whatsapp_click',
  'phone_click',
  'form_started',
  'form_submit',
  'generate_lead',
  'add_to_cart',
  'cta_click',
  'form_abandoned',
  'scroll_depth',
]);

// Aktif A/B test varyantlarını sessionStorage'dan oku (tüm dönüşümlere eklenir)
const getExperimentParams = (): Record<string, string> => {
  if (typeof window === 'undefined') return {};
  try {
    const raw = sessionStorage.getItem('pekcon_ab_variants');
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, string>;
    const out: Record<string, string> = {};
    for (const [key, val] of Object.entries(parsed)) {
      out[`ab_${key.replace(/-/g, '_')}`] = val;
    }
    return out;
  } catch {
    return {};
  }
};

// "İletişime geçti" işareti: WhatsApp / telefon tıklaması veya form gönderiminden
// sonra çıkış pop-up'ı gösterilmez (mobilde WhatsApp'tan dönen ziyaretçi sekmeye
// geri döndüğü için pop-up'ı tetikliyordu).
export const CONTACTED_KEY = 'pekcon_contacted_at';
export const CONTACTED_EVENT = 'pekcon-contacted';
const CONTACTED_TTL_MS = 24 * 60 * 60 * 1000;

export const markContacted = () => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(CONTACTED_KEY, Date.now().toString());
  } catch { /* ignore */ }
  window.dispatchEvent(new Event(CONTACTED_EVENT));
};

export const hasContactedRecently = (): boolean => {
  if (typeof window === 'undefined') return false;
  try {
    const at = parseInt(localStorage.getItem(CONTACTED_KEY) || '', 10);
    return !Number.isNaN(at) && Date.now() - at < CONTACTED_TTL_MS;
  } catch {
    return false;
  }
};

// Base tracking function (dataLayer + gtag)
export const trackEvent = (event: string, data: Record<string, any> = {}) => {
  if (typeof window === 'undefined') return;

  const enrichedData = {
    ...getExperimentParams(),
    ...data,
  };

  // Push to dataLayer
  if (window.dataLayer) {
    window.dataLayer.push({
      event,
      timestamp: new Date().toISOString(),
      ...enrichedData,
    });
  }

  // GTM'de GA4 etiketi olmayan olaylar için doğrudan gtag ile GA4'e gönder
  if (!GTM_HANDLED_EVENTS.has(event) && typeof window.gtag === 'function') {
    window.gtag('event', event, enrichedData);
  }
};

// Lead form conversion — Google Ads conversion event
export const trackLeadConversion = (formData: QuoteFormData) => {
  trackEvent('generate_lead', {
    currency: 'TRY',
    value: estimateLeadValue(formData),
    method: 'quote_form',
    lead_type: 'quote_request',
    container_type: formData.containerType,
    user_type: formData.companyName ? 'B2B' : 'B2C',
  });
};

// WhatsApp conversion — Google Ads conversion event
export const trackWhatsAppConversion = (locale: string) => {
  if (typeof window === 'undefined') return;
  markContacted();

  // localStorage'dan UTM / gclid verilerini oku
  const tracking = (() => {
    try { return JSON.parse(localStorage.getItem('site_tracking_data') || '{}'); }
    catch { return {}; }
  })();

  const now = new Date();
  const transactionId = `wa_${now.getTime()}`;

  // Not: WhatsApp tıklaması GA4'e generate_lead olarak GÖNDERİLMEZ.
  // generate_lead yalnızca teklif formu için kullanılır; WhatsApp ayrı bir
  // dönüşüm (whatsapp_click) olarak ölçülür. Aksi halde Google Ads'te
  // WhatsApp tıklamaları form lead'i olarak çift sayılır.

  // DataLayer — GTM bu event'i yakalar ve Google Ads'e iletir
  trackEvent('whatsapp_click', {
    cta_location: 'floating_button',
    method: 'whatsapp',
    locale,
    conversion_time: now.toISOString(),
    page_url: window.location.href,
    page_path: window.location.pathname,
    page_referrer: document.referrer || '(direct)',
    utm_source: tracking.utmSource || '(none)',
    utm_medium: tracking.utmMedium || '(none)',
    utm_campaign: tracking.utmCampaign || '(none)',
    utm_term: tracking.utmTerm || '(none)',
    gclid: tracking.gclid || null,
    fbclid: tracking.fbclid || null,
    transaction_id: transactionId,
  });
};

// Telefon (tel:) tıklaması — mobilde arama başlatır; GTM bu event'i GA4'e ve
// Google Ads telefon dönüşümüne iletir.
export const trackPhoneClick = (phoneNumber: string, ctaLocation: string) => {
  if (typeof window === 'undefined') return;
  markContacted();
  trackEvent('phone_click', {
    method: 'phone',
    phone_number: phoneNumber,
    cta_location: ctaLocation,
    page_path: window.location.pathname,
    // Her tıklamaya benzersiz ID: Ads etiketi dönüşümü tekilleştirebilsin
    transaction_id: `tel_${Date.now()}`,
  });
};

// Form Tracking Events
export interface QuoteFormData {
  transactionType: string;
  containerCategory: string;
  containerType?: string;
  quantity: number;
  fullName?: string;
  email?: string;
  phone?: string;
  company?: string;
  companyName?: string;
  notes?: string;
}

export const estimateLeadValue = (formData: QuoteFormData): number => {
  // Estimate lead value based on container type and quantity
  const baseValues: Record<string, number> = {
    '20DC': 1500,
    '40DC': 2500,
    '40HC': 2800,
    '20OT': 2200,
    '20FR': 2000,
    '40RF': 4500,
    '40OT': 3200,
    '40FR': 3000,
    '45HC': 3200,
  };

  const baseValue = formData.containerType ? baseValues[formData.containerType] || 2000 : 2000;
  return baseValue * formData.quantity;
};

export const trackQuoteFormSubmit = (formData: QuoteFormData) => {
  markContacted();
  // Split fullName into first and last name for Enhanced Conversions
  const nameParts = formData.fullName?.split(' ') || [];
  const firstName = nameParts[0] || '';
  const lastName = nameParts.slice(1).join(' ') || '';

  const userSegment = formData.companyName ? 'B2B' : 'B2C';

  const session = formSession['quote_form'];
  const time_spent = session ? Math.round((Date.now() - session.startTime) / 1000) : undefined;
  const first_field = session?.firstField ?? undefined;
  delete formSession['quote_form'];

  trackEvent('form_submit', {
    form_name: 'quote_form',
    lead_type: 'quote_request',
    form_type: formData.transactionType,
    container_category: formData.containerCategory,
    container_type: formData.containerType,
    quantity: formData.quantity,
    estimated_value: estimateLeadValue(formData),
    user_type: userSegment,
    first_field,
    time_spent,
    // Enhanced Conversions Data — key names must match GTM dlv variables
    user_email: formData.email,
    user_phone: formData.phone,
    user_first_name: firstName,
    user_last_name: lastName,
  });
};

export const trackQuickQuoteSubmit = (input: string) => {
  const isEmail = input.includes('@');
  const isPhone = /^[\d\s\+\-\(\)]+$/.test(input);

  trackEvent('quick_lead_submit', {
    form_name: 'hero_quick_quote',
    input_type: isEmail ? 'email' : isPhone ? 'phone' : 'other',
    input_length: input.length,
  });
};

export const trackFormError = (formName: string, field: string, error: string) => {
  trackEvent('form_error', {
    form_name: formName,
    field_name: field,
    error_message: error,
  });
};

// Form session state — reset on each form start
const formSession: Record<string, { startTime: number; firstField: string | null }> = {};

export const trackFormFieldFocus = (formName: string, field: string) => {
  if (formSession[formName] && !formSession[formName].firstField) {
    formSession[formName].firstField = field;
  }
  trackEvent('form_field_focus', {
    form_name: formName,
    field_name: field,
  });
};

export const trackFormStarted = (formName: string) => {
  formSession[formName] = { startTime: Date.now(), firstField: null };
  trackEvent('form_started', {
    form_name: formName,
  });
};

export const trackFormAbandoned = (formName: string, lastField?: string) => {
  const session = formSession[formName];
  const time_spent = session ? Math.round((Date.now() - session.startTime) / 1000) : undefined;
  const first_field = session?.firstField ?? undefined;
  delete formSession[formName];

  trackEvent('form_abandoned', {
    form_name: formName,
    last_field: lastField,
    first_field,
    time_spent,
    page_location: typeof window !== 'undefined' ? window.location.pathname : '',
    timestamp: new Date().toISOString(),
  });
};

// Interaction Tracking Events
export const trackCTAClick = (ctaName: string, location: string, ctaText?: string) => {
  trackEvent('cta_click', {
    cta_name: ctaName,
    cta_location: location,
    cta_text: ctaText,
  });
};

export const trackLanguageSwitch = (fromLang: string, toLang: string) => {
  trackEvent('language_switch', {
    from_language: fromLang,
    to_language: toLang,
  });
};

// Enhanced Ecommerce Events (GA4 Format)
export const trackViewItem = (containerType: string, containerCategory: string) => {
  trackEvent('view_item', {
    currency: 'TRY',
    items: [
      {
        item_id: containerType,
        item_name: `Container ${containerType}`,
        item_category: containerCategory,
      },
    ],
  });
};

export const trackBeginCheckout = (containerType?: string) => {
  trackEvent('begin_checkout', {
    currency: 'TRY',
    ...(containerType && {
      items: [
        {
          item_id: containerType,
          item_name: `Container ${containerType}`,
        },
      ],
    }),
  });
};

// 3D Model Interaction Tracking
export const track3DInteraction = (
  containerType: string,
  action: 'drag_end' | 'type_view',
  data: { drag_duration_ms?: number; rotation_delta?: number; view_duration_ms?: number }
) => {
  trackEvent('container_3d_interaction', {
    container_type: containerType,
    action,
    ...data,
  });
};

// Form Field Dwell Time
export const trackFormFieldDwell = (
  formName: string,
  fieldName: string,
  dwellMs: number,
  correctionCount: number
) => {
  trackEvent('form_field_dwell', {
    form_name: formName,
    field_name: fieldName,
    dwell_ms: dwellMs,
    correction_count: correctionCount,
  });
};

// Form Step Transition Timing
export const trackFormStepTime = (
  fromStep: number,
  toStep: number,
  stepDurationMs: number,
  direction: 'forward' | 'back'
) => {
  trackEvent('form_step_time', {
    form_name: 'quote_form',
    from_step: fromStep,
    to_step: toStep,
    step_duration_ms: stepDurationMs,
    direction,
  });
};

// Sticky Bar Events
export const trackStickyBarEvent = (
  action: 'impression' | 'cta_click' | 'dismiss',
  locale: string
) => {
  trackEvent('sticky_bar_event', {
    action,
    locale,
  });
};

// Scroll Depth Tracking
export const trackScrollDepth = (percentage: number) => {
  trackEvent('scroll_depth', {
    scroll_percentage: percentage,
    page_location: typeof window !== 'undefined' ? window.location.pathname : '',
  });
};
