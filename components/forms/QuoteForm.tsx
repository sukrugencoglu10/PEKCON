'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { quoteFormSchema, QuoteFormData } from '@/lib/validators';
import FormInput from './FormInput';
import FormSelect from './FormSelect';
import FormTextarea from './FormTextarea';
import Button from '../ui/Button';
import { getTranslations, type Locale } from '@/lib/i18n';
import { Check, ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { LEGAL_PATHS } from '@/lib/legal';
import { hasConsent } from '@/lib/consent';
import type { ContainerType } from '@/components/home/KonteynerScene';
import {
  trackQuoteFormSubmit,
  trackLeadConversion,
  trackFormFieldFocus,
  trackFormError,
  trackFormStarted,
  trackFormAbandoned,
  trackFormFieldDwell,
} from '@/lib/gtm';

const FORM_TO_SCENE_TYPE: Record<string, Record<string, ContainerType>> = {
  standard_cargo: {
    '20DC': '20dc',
    '40DC': '40dc',
    '40HC': '40hc',
    '45HC': '45hc',
  },
  refrigerated: {
    '20': '20rf',
    '40': '40rf',
  },
  flat_rack: {
    '20': '20fr',
    '40': '40fr',
  },
  open_top: {
    '20': '20ot',
    '40': '40ot',
  },
};

// Konteyner penceresinden gelen ?tip= değerleri (ör. /tr/teklif-al?tip=40HC)
const CONTAINER_TYPE_CHIPS: {
  id: string;
  prefillKey: string;
  labelTr: string;
  labelEn: string;
  category: QuoteFormData['containerCategory'];
  type: string;
}[] = [
  { id: '20DC', prefillKey: '20DC', labelTr: "20' DC", labelEn: "20' DC", category: 'standard_cargo', type: '20DC' },
  { id: '40DC', prefillKey: '40DC', labelTr: "40' DC", labelEn: "40' DC", category: 'standard_cargo', type: '40DC' },
  { id: '40HC', prefillKey: '40HC', labelTr: "40' HC", labelEn: "40' HC", category: 'standard_cargo', type: '40HC' },
  { id: '45HC', prefillKey: '45HC', labelTr: "45' HC", labelEn: "45' HC", category: 'standard_cargo', type: '45HC' },
  { id: 'REEFER', prefillKey: '40REEFER', labelTr: 'Reefer', labelEn: 'Reefer', category: 'refrigerated', type: '40' },
  { id: 'OPENTOP', prefillKey: 'OPENTOP', labelTr: 'Open Top', labelEn: 'Open Top', category: 'open_top', type: '40' },
  { id: 'FLATRACK', prefillKey: 'FLATRACK', labelTr: 'Flat Rack', labelEn: 'Flat Rack', category: 'flat_rack', type: '40' },
];

const VALID_PHONE = /^\+[1-9][0-9]{6,14}$/;

function readTrackingData(): Record<string, string> {
  try {
    const raw = localStorage.getItem('site_tracking_data');
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

/** Sayfa kapanırken de gitmesi gereken istekler için (sendBeacon, yoksa keepalive fetch). */
function sendOnExit(url: string, payload: unknown) {
  const body = JSON.stringify(payload);
  try {
    if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
      const ok = navigator.sendBeacon(url, new Blob([body], { type: 'application/json' }));
      if (ok) return;
    }
  } catch {}
  fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    keepalive: true,
  }).catch(() => {});
}

export default function QuoteForm({
  locale = 'tr',
  compact = false,
  onContainerTypeChange,
}: {
  locale?: Locale;
  compact?: boolean;
  onContainerTypeChange?: (type: ContainerType | null) => void;
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [showDetails, setShowDetails] = useState(false);
  const formRef = useRef<HTMLFormElement | null>(null);
  const formTopRef = useRef<HTMLDivElement | null>(null);

  // Form oturumu durumu (closure'larda bayat kalmaması için ref)
  const interactedRef = useRef(false);
  const submittedRef = useRef(false);
  const exitHandledRef = useRef(false);
  const lastFieldRef = useRef<string>('');
  const fieldFocusTimeRef = useRef<Record<string, number>>({});
  const fieldInitialValueRef = useRef<Record<string, string>>({});
  // Stable session ID for correlating events in the analytics API
  const sessionIdRef = useRef<string>(
    typeof crypto !== 'undefined' ? crypto.randomUUID() : Math.random().toString(36).slice(2)
  );
  // Unique event ID for Meta CAPI / GA4 deduplication (client + server aynı ID'yi kullanır)
  const eventIdRef = useRef<string>(
    typeof crypto !== 'undefined' ? crypto.randomUUID() : Math.random().toString(36).slice(2)
  );

  const t = getTranslations(locale);
  const f = t.quotePage.form as any;

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    getValues,
    formState: { errors },
    reset,
  } = useForm<QuoteFormData>({
    resolver: zodResolver(quoteFormSchema),
    defaultValues: {
      transactionType: 'purchase',
      containerCategory: 'standard_cargo',
      quantity: 1,
      phone: locale === 'en' ? '+' : '+90',
      email: '',
    },
    mode: 'onTouched',
  });

  const containerCategory = watch('containerCategory');
  const containerTypeValue = watch('containerType');

  // Sync selected container type with parent (3D scene)
  useEffect(() => {
    const categoryMap = FORM_TO_SCENE_TYPE[containerCategory];
    if (!categoryMap) {
      onContainerTypeChange?.(null);
      return;
    }
    const mapped = containerTypeValue ? categoryMap[containerTypeValue] ?? null : null;
    onContainerTypeChange?.(mapped);
  }, [containerTypeValue, containerCategory, onContainerTypeChange]);

  // Konteyner penceresinden seçilen tipi forma önceden doldur (?tip=40HC)
  useEffect(() => {
    try {
      const tip = new URLSearchParams(window.location.search).get('tip')?.toUpperCase();
      const matched = tip ? CONTAINER_TYPE_CHIPS.find((c) => c.prefillKey === tip || c.id === tip) : undefined;
      if (matched) {
        setValue('containerCategory', matched.category);
        setValue('containerType', matched.type);
      }
    } catch {}
  }, [setValue]);

  /**
   * Kullanıcı formu göndermeden sayfadan ayrılırsa (sekme kapanır, başka uygulamaya geçer,
   * sayfa değişir): bir kez "form bırakıldı" kaydı at; telefon geçerliyse yarım lead'i kaydet.
   */
  const handleExit = useCallback(() => {
    if (exitHandledRef.current || submittedRef.current || !interactedRef.current) return;
    exitHandledRef.current = true;

    const values = getValues();
    const tracking = readTrackingData();

    trackFormAbandoned('quote_form', lastFieldRef.current);

    sendOnExit('/api/analytics/conversion', {
      type: 'form_abandon',
      utm_source: tracking.utmSource,
      utm_medium: tracking.utmMedium,
      utm_campaign: tracking.utmCampaign,
      utm_term: tracking.utmTerm,
      gclid: tracking.gclid,
      fbclid: tracking.fbclid,
      original_referrer: tracking.originalReferrer,
      page_url: window.location.href,
    });

    if (VALID_PHONE.test(values.phone ?? '')) {
      sendOnExit('/api/quote/partial', {
        phone: values.phone,
        fullName: values.fullName || undefined,
        containerCategory: values.containerCategory || undefined,
        containerType: values.containerType || undefined,
        quantity: Number(values.quantity) || undefined,
        gclid: tracking.gclid || undefined,
      });
    }
  }, [getValues]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') handleExit();
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', handleExit);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', handleExit);
      // Site içi sayfa değişiminde (bileşen kaldırılırken) de say
      handleExit();
    };
  }, [handleExit]);

  // Alan odak / bekleme süresi takibi — yalnızca bu formun kendi <form> öğesine bağlanır
  useEffect(() => {
    const formElement = formRef.current;
    if (!formElement) return;

    const handleFocusIn = (e: Event) => {
      const target = e.target as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
      const fieldName = target.getAttribute('name') || '';
      if (!fieldName) return;

      if (!interactedRef.current) {
        interactedRef.current = true;
        exitHandledRef.current = false;
        trackFormStarted('quote_form');
      }

      lastFieldRef.current = fieldName;
      trackFormFieldFocus('quote_form', fieldName);
      fieldFocusTimeRef.current[fieldName] = Date.now();
      fieldInitialValueRef.current[fieldName] = target.value ?? '';
    };

    const handleFocusOut = (e: Event) => {
      const target = e.target as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
      const fieldName = target.getAttribute('name') || '';

      if (fieldName && fieldFocusTimeRef.current[fieldName]) {
        const dwellMs = Date.now() - fieldFocusTimeRef.current[fieldName];
        const correctionCount =
          fieldInitialValueRef.current[fieldName] !== undefined &&
          fieldInitialValueRef.current[fieldName] !== '' &&
          (target.value ?? '') !== fieldInitialValueRef.current[fieldName]
            ? 1
            : 0;
        trackFormFieldDwell('quote_form', fieldName, dwellMs, correctionCount);
        fetch('/api/analytics/events', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            field_name: fieldName,
            dwell_ms: dwellMs,
            correction_count: correctionCount,
            step: 1,
            session_id: sessionIdRef.current,
          }),
        }).catch(() => null);
        delete fieldFocusTimeRef.current[fieldName];
      }
    };

    formElement.addEventListener('focusin', handleFocusIn);
    formElement.addEventListener('focusout', handleFocusOut);
    return () => {
      formElement.removeEventListener('focusin', handleFocusIn);
      formElement.removeEventListener('focusout', handleFocusOut);
    };
  }, [submitStatus]);

  // Track form errors
  useEffect(() => {
    Object.entries(errors).forEach(([field, error]) => {
      if (error?.message) {
        trackFormError('quote_form', field, error.message as string);
      }
    });
  }, [errors]);

  // İsteğe bağlı alanlarda hata varsa (ör. hatalı e-posta) bölümü açık göster
  useEffect(() => {
    if (errors.email || errors.companyName || errors.notes || errors.region) setShowDetails(true);
  }, [errors.email, errors.companyName, errors.notes, errors.region]);

  const onSubmit = async (data: QuoteFormData) => {
    setIsSubmitting(true);

    try {
      const trackingData = readTrackingData();

      const payload = {
        ...data,
        email: data.email?.trim() || undefined,
        utmSource: trackingData.utmSource,
        utmMedium: trackingData.utmMedium,
        utmCampaign: trackingData.utmCampaign,
        utmTerm: trackingData.utmTerm,
        gclid: trackingData.gclid,
        originalReferrer: trackingData.originalReferrer,
        fbclid: trackingData.fbclid,   // Meta _fbc için
        event_id: eventIdRef.current,  // CAPI / GA4 deduplikasyon ID'si
        marketingConsent: hasConsent('marketing'), // KVKK: Meta CAPI yalnızca onayla
      };

      const response = await fetch('/api/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error('Submission failed');

      submittedRef.current = true;

      // Meta Pixel — client-side Lead eventi (server CAPI ile deduplikasyon için aynı event_id)
      if (typeof window !== 'undefined' && typeof window.fbq === 'function') {
        window.fbq(
          'track',
          'Lead',
          {
            currency: 'TRY',
            value: data.quantity * 2000, // Tahmini değer — CAPI ile aynı mantık
            content_category: data.containerCategory,
            content_name: data.containerType ?? 'unknown',
          },
          { eventID: eventIdRef.current }
        );
      }

      // Fire tracking only after successful submission
      const trackingPayload = { ...data, email: payload.email };
      // Not: add_to_cart artık gönderilmiyor; sitede sepet yok ve form gönderimini
      // form_submit/generate_lead ile çift sayıyordu.
      trackQuoteFormSubmit(trackingPayload);
      trackLeadConversion(trackingPayload);

      setSubmitStatus('success');
    } catch (error) {
      console.error('Form submission error:', error);
      setSubmitStatus('error');
      setTimeout(() => setSubmitStatus('idle'), 5000);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNewRequest = () => {
    reset();
    setShowDetails(false);
    interactedRef.current = false;
    submittedRef.current = false;
    exitHandledRef.current = false;
    eventIdRef.current =
      typeof crypto !== 'undefined' ? crypto.randomUUID() : Math.random().toString(36).slice(2);
    setSubmitStatus('idle');
  };

  if (submitStatus === 'success') {
    return (
      <div className="p-8 bg-green-50 border border-green-200 rounded-2xl text-center animate-scale-in">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Check className="w-8 h-8 text-green-600" aria-hidden="true" />
        </div>
        <h3 className="text-2xl font-display font-bold text-green-800 mb-2">
          {f.success}
        </h3>
        <p className="text-green-700 mb-6">
          {t.quotePage.subtitle}
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <a
            href={`https://wa.me/905427179357?text=${encodeURIComponent(
              locale === 'en'
                ? 'Hello, I just submitted a quote request on pekcon.com.'
                : 'Merhaba, pekcon.com üzerinden teklif talebi ilettim.'
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center rounded-lg bg-green-700 hover:bg-green-800 text-white font-semibold text-sm px-5 py-2.5 transition-colors"
          >
            {locale === 'en' ? 'Speed up on WhatsApp' : "WhatsApp'tan Hızlandır"}
          </a>
          <button
            type="button"
            onClick={handleNewRequest}
            className="w-full sm:w-auto inline-flex items-center justify-center rounded-lg border border-green-300 bg-white hover:bg-green-100/60 text-green-800 font-semibold text-sm px-5 py-2.5 transition-colors"
          >
            {locale === 'en' ? 'New Quote Request' : 'Yeni Teklif İste'}
          </button>
        </div>
      </div>
    );
  }

  const phoneRegistration = register('phone');

  const selectChip = (chip: (typeof CONTAINER_TYPE_CHIPS)[number]) => {
    setValue('containerCategory', chip.category, { shouldDirty: true });
    setValue('containerType', chip.type, { shouldDirty: true });
    // Zaten seçili kutucuğa yeniden tıklanınca form değeri değişmez; görseli yine de güncelle
    onContainerTypeChange?.(FORM_TO_SCENE_TYPE[chip.category]?.[chip.type] ?? null);
  };

  return (
    <div ref={formTopRef} className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
      <form
        ref={formRef}
        className={compact ? 'p-4 xl:p-5 space-y-3' : 'p-6 md:p-8 space-y-5'}
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        {/* Yalnızca satın alma hizmeti verildiği için tek seçenek: tam genişlik ve her zaman seçili */}
        <label
          className={`relative flex w-full items-center justify-center border-2 rounded-xl border-primary-500 bg-primary-50 text-primary-700 cursor-default ${
            compact ? 'p-2.5 text-sm' : 'p-4'
          }`}
        >
          <input
            type="radio"
            value="purchase"
            {...register('transactionType')}
            className="sr-only"
          />
          <span className="font-medium">{f.purchase}</span>
        </label>

        {/* İletişim bilgileri en başta: en değerli bilgi önce alınır */}
        <div className={compact ? 'grid sm:grid-cols-2 gap-2.5' : 'grid sm:grid-cols-2 gap-4'}>
          <FormInput
            type="text"
            label={`${f.fullName} *`}
            autoComplete="name"
            className={compact ? 'py-2 px-3 text-sm' : undefined}
            {...register('fullName')}
            error={errors.fullName?.message}
          />
          <FormInput
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            label={`${f.phone} *`}
            placeholder={locale === 'en' ? '+44 7XXX XXXXXX' : '+90 5XX XXX XX XX'}
            className={compact ? 'py-2 px-3 text-sm' : undefined}
            {...phoneRegistration}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
              let val = e.target.value;
              if (locale === 'tr') {
                if (!val.startsWith('+90')) val = '+90';
                const digits = val.slice(3).replace(/[^0-9]/g, '').slice(0, 10);
                e.target.value = '+90' + digits;
              } else {
                const digits = val.replace(/[^0-9]/g, '').slice(0, 15);
                e.target.value = '+' + digits;
              }
              phoneRegistration.onChange(e);
            }}
            error={errors.phone?.message}
          />
        </div>

        {/* 7 konteyner tipi — 2 satır: üstte 4 standart, altta 3 özel tip */}
        <div>
          <p className="block text-sm font-medium text-dark-800 mb-2">
            {f.type}
          </p>
          <div className="space-y-1.5 sm:space-y-2">
            <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
              {CONTAINER_TYPE_CHIPS.slice(0, 4).map((chip) => {
                const active =
                  containerCategory === chip.category && containerTypeValue === chip.type;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => selectChip(chip)}
                    className={`rounded-lg border px-1.5 sm:px-2 py-2.5 text-xs sm:text-[13px] font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${
                      active
                        ? 'bg-primary-600 border-primary-600 text-white shadow-sm'
                        : 'bg-gray-50 border-gray-200 text-dark-800 hover:border-primary-400 hover:bg-primary-50/40'
                    }`}
                  >
                    {locale === 'en' ? chip.labelEn : chip.labelTr}
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
              {CONTAINER_TYPE_CHIPS.slice(4).map((chip) => {
                const active =
                  containerCategory === chip.category && containerTypeValue === chip.type;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => selectChip(chip)}
                    className={`rounded-lg border px-1.5 sm:px-2 py-2.5 text-xs sm:text-[13px] font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${
                      active
                        ? 'bg-primary-600 border-primary-600 text-white shadow-sm'
                        : 'bg-gray-50 border-gray-200 text-dark-800 hover:border-primary-400 hover:bg-primary-50/40'
                    }`}
                  >
                    {locale === 'en' ? chip.labelEn : chip.labelTr}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className={compact ? 'grid grid-cols-2 gap-2.5' : 'grid grid-cols-2 gap-4'}>
          <FormInput
            type="number"
            inputMode="numeric"
            className={compact ? 'h-10 py-0 px-3 text-sm' : 'h-12 py-0'}
            label={`${f.quantity} *`}
            {...register('quantity', { valueAsNumber: true })}
            error={errors.quantity?.message}
            min={1}
            max={1000}
          />

          <FormSelect
            label={
              <>
                <span className="sm:hidden">{locale === 'en' ? 'Pickup Region' : 'Alınacak Bölge'}</span>
                <span className="hidden sm:inline">{f.region}</span>
              </>
            }
            className={compact ? 'h-10 py-0 px-3 text-sm' : 'h-12 py-0'}
            {...register('region')}
            error={errors.region?.message}
            options={
              locale === 'en'
                ? [
                    { value: '', label: f.select },
                    { value: 'istanbul_avrupa', label: 'Istanbul (Europe)' },
                    { value: 'istanbul_anadolu', label: 'Istanbul (Asia)' },
                    { value: 'kocaeli_gebze', label: 'Kocaeli (Gebze)' },
                    { value: 'izmir_aliaga', label: 'Izmir (Aliaga)' },
                    { value: 'mersin', label: 'Mersin' },
                    { value: 'gemlik', label: 'Bursa (Gemlik)' },
                    { value: 'iskenderun', label: 'Iskenderun' },
                    { value: 'samsun', label: 'Samsun' },
                    { value: 'antalya', label: 'Antalya' },
                    { value: 'hamburg', label: 'Hamburg (Germany)' },
                    { value: 'rotterdam', label: 'Rotterdam (Netherlands)' },
                    { value: 'diger', label: 'Other / Unspecified' },
                  ]
                : [
                    { value: '', label: f.select },
                    { value: 'istanbul_avrupa', label: 'İstanbul (Avrupa)' },
                    { value: 'istanbul_anadolu', label: 'İstanbul (Anadolu)' },
                    { value: 'kocaeli_gebze', label: 'Kocaeli (Gebze)' },
                    { value: 'izmir_aliaga', label: 'İzmir (Aliağa)' },
                    { value: 'mersin', label: 'Mersin' },
                    { value: 'gemlik', label: 'Bursa (Gemlik)' },
                    { value: 'iskenderun', label: 'İskenderun' },
                    { value: 'samsun', label: 'Samsun' },
                    { value: 'antalya', label: 'Antalya' },
                    { value: 'hamburg', label: 'Hamburg (Almanya)' },
                    { value: 'rotterdam', label: 'Rotterdam (Hollanda)' },
                    { value: 'diger', label: 'Diğer / Belirtilmemiş' },
                  ]
            }
          />
        </div>

        {/* İsteğe bağlı ek bilgiler */}
        <div className="border-t border-gray-100 pt-4">
          <button
            type="button"
            onClick={() => setShowDetails((v) => !v)}
            className="flex w-full items-center justify-between text-sm font-medium text-primary-700 hover:text-primary-800"
            aria-expanded={showDetails}
          >
            {showDetails ? f.hideDetails : f.optionalDetails}
            <ChevronDown
              size={18}
              className={`transition-transform ${showDetails ? 'rotate-180' : ''}`}
            />
          </button>

          {showDetails && (
            <div className="overflow-hidden animate-fade-in">
              <div className="space-y-4 pt-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <FormInput
                    type="email"
                    autoComplete="email"
                    label={`${f.email} (${f.optional})`}
                    {...register('email')}
                    error={errors.email?.message}
                  />
                  <FormInput
                    type="text"
                    autoComplete="organization"
                    label={`${f.company} (${f.optional})`}
                    {...register('companyName')}
                    error={errors.companyName?.message}
                  />
                </div>

                <FormTextarea
                  label={`${f.notes} (${f.optional})`}
                  placeholder={f.notesPlaceholder}
                  {...register('notes')}
                  error={errors.notes?.message}
                />
              </div>
            </div>
          )}
        </div>

        <Button
          type="submit"
          variant="primary"
          disabled={isSubmitting}
          className="w-full bg-gradient-to-r from-primary-500 to-accent-500 hover:from-primary-600 hover:to-accent-600 hover:shadow-lg hover:shadow-primary-500/40"
        >
          {isSubmitting ? f.submitting : f.submit}
        </Button>

        <p className="text-xs text-gray-500 text-center leading-relaxed">
          {f.dataNotice}{' '}
          <Link
            href={LEGAL_PATHS.privacy[locale === 'en' ? 'en' : 'tr']}
            target="_blank"
            className="underline hover:text-primary-700"
          >
            {locale === 'en' ? 'Privacy Notice' : 'KVKK Aydınlatma Metni'}
          </Link>
        </p>

        {submitStatus === 'error' && (
          <div className="p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm text-center animate-fade-in">
            {f.error}
          </div>
        )}
      </form>
    </div>
  );
}
