import { dedupe, flag } from 'flags/next';
import type { ReadonlyHeaders, ReadonlyRequestCookies } from 'flags';
import { getOrGenerateVisitorId } from '@/lib/ab-visitor';

// Varyant ataması yerelde yapılır: Vercel Flags (vercelAdapter) her istekte
// ücretli bir "Flag Request" sayıyordu; Hobby planda aylık 10.000 limit aşılınca
// 08.12.2026'da tüm hesap durduruldu. Aynı ziyaretçi (ab_uid çerezi) her zaman
// aynı varyantı görür; dağılım 50/50. Hiçbir ağ isteği yapılmaz.
// Middleware varyantı doğrudan assignVariant ile seçer (flags SDK middleware'de
// ziyaretçi kimliğini güvenilir iletmiyor); flag tanımları varyant sayfalarının
// üretimi ve Vercel Toolbar için duruyor.
function hashToUnit(input: string): number {
  // FNV-1a 32-bit
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0) / 0x100000000;
}

function assignVariant<T extends string>(key: string, visitorId: string, variants: readonly [T, T]): T {
  return hashToUnit(`${key}:${visitorId}`) < 0.5 ? variants[0] : variants[1];
}

const SALES_PRICE_BOX_KEY = 'sales-price-box-test';
const SALES_PRICE_BOX_VARIANTS = ['control', 'whatsapp-first'] as const;
const STICKY_BAR_KEY = 'sticky-bar-test';
const STICKY_BAR_VARIANTS = ['control', 'whatsapp-bar'] as const;

// Satılık Konteyner fiyat kutusu A/B testi sonlandırıldı: herkes 7 konteyner
// tipli büyük WhatsApp fiyat kutusunu ('whatsapp-first') görür.
export const salesPriceBoxVariantFor = (_visitorId: string): (typeof SALES_PRICE_BOX_VARIANTS)[number] =>
  'whatsapp-first';
// Test #3 (alt çubukta WhatsApp) 09.12.2026'da sonlandırıldı: herkes kontrol
// (Hemen Ara + Teklif Al, WhatsApp yüzen butonda) görür. Middleware mevcut
// whatsapp-bar çerezlerini de bir sonraki istekte 'control' ile değiştirir.
export const stickyBarVariantFor = (_visitorId: string): (typeof STICKY_BAR_VARIANTS)[number] =>
  'control';

function splitDecide<T extends string>(key: string, variants: readonly [T, T]) {
  return ({ entities }: { entities?: FlagEntities }): T => {
    const id = entities?.user?.id;
    return id ? assignVariant(key, id, variants) : variants[0];
  };
}

export type SalesPriceBoxVariant = 'control' | 'whatsapp-first';
export type StickyBarVariant = 'control' | 'whatsapp-bar';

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

export const salesPriceBoxTest = flag<SalesPriceBoxVariant, FlagEntities>({
  key: SALES_PRICE_BOX_KEY,
  description: 'Satilik Konteyner sayfasi WhatsApp fiyat kutusu A/B testi',
  defaultValue: 'whatsapp-first',
  options: [
    { value: 'control', label: 'Kontrol (Mevcut)' },
    { value: 'whatsapp-first', label: 'WhatsApp Oncelikli + Tip Secimi' },
  ],
  identify,
  decide: () => 'whatsapp-first',
});

export const stickyBarTest = flag<StickyBarVariant, FlagEntities>({
  key: STICKY_BAR_KEY,
  description: 'Alt sabit cubukta WhatsApp butonu A/B testi',
  defaultValue: 'control',
  options: [
    { value: 'control', label: 'Kontrol (Ara + Teklif Al)' },
    { value: 'whatsapp-bar', label: 'WhatsApp + Ara + Teklif Al' },
  ],
  identify,
  decide: splitDecide(STICKY_BAR_KEY, STICKY_BAR_VARIANTS),
});

export const salesPageFlags = [salesPriceBoxTest] as const;
