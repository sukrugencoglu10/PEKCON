import { dedupe, flag } from 'flags/next';
import type { ReadonlyHeaders, ReadonlyRequestCookies } from 'flags';
import { vercelAdapter } from '@flags-sdk/vercel';
import { getOrGenerateVisitorId } from '@/lib/ab-visitor';

export type HeroCtaVariant = 'control' | 'fast-price';
export type SalesPriceBoxVariant = 'control' | 'whatsapp-first';
export type StickyBarVariant = 'control' | 'whatsapp-bar';
export type QuoteFormVariant = 'control' | 'quick-form';

export interface FlagEntities {
  user?: { id: string };
}

const identify = dedupe(
  async ({
    cookies,
    headers,
  }: {
    cookies: ReadonlyRequestCookies;
    headers: ReadonlyHeaders;
  }): Promise<FlagEntities> => {
    const visitorId = await getOrGenerateVisitorId(cookies, headers);
    return { user: { id: visitorId } };
  },
);

export const heroCtaTest = flag<HeroCtaVariant, FlagEntities>({
  key: 'hero-cta-test',
  description: 'Ana sayfa Hero CTA A/B testi',
  defaultValue: 'control',
  options: [
    { value: 'control', label: 'Kontrol (Mevcut)' },
    { value: 'fast-price', label: 'Hizli Fiyat (2 Dakikada Fiyat Al)' },
  ],
  identify,
  adapter: vercelAdapter,
});

export const salesPriceBoxTest = flag<SalesPriceBoxVariant, FlagEntities>({
  key: 'sales-price-box-test',
  description: 'Satilik Konteyner sayfasi WhatsApp fiyat kutusu A/B testi',
  defaultValue: 'control',
  options: [
    { value: 'control', label: 'Kontrol (Mevcut)' },
    { value: 'whatsapp-first', label: 'WhatsApp Oncelikli + Tip Secimi' },
  ],
  identify,
  adapter: vercelAdapter,
});

export const stickyBarTest = flag<StickyBarVariant, FlagEntities>({
  key: 'sticky-bar-test',
  description: 'Alt sabit cubukta WhatsApp butonu A/B testi',
  defaultValue: 'control',
  options: [
    { value: 'control', label: 'Kontrol (Ara + Teklif Al)' },
    { value: 'whatsapp-bar', label: 'WhatsApp + Ara + Teklif Al' },
  ],
  identify,
  adapter: vercelAdapter,
});

export const quoteFormTest = flag<QuoteFormVariant, FlagEntities>({
  key: 'quote-form-test',
  description: 'Teklif formu kisa vs detayli A/B testi',
  defaultValue: 'control',
  options: [
    { value: 'control', label: 'Kontrol (2 Adimli Detayli)' },
    { value: 'quick-form', label: 'Tek Adim Hizli Form' },
  ],
  identify,
  adapter: vercelAdapter,
});

export const homeFlags = [heroCtaTest] as const;
export const salesPageFlags = [salesPriceBoxTest] as const;
