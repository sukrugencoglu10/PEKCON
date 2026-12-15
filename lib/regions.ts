// Teklif formundaki "Teslimat Bölgesi" seçenekleri.
// value: forma ve API'ye giden kod; tr/en: ekranda ve e-postada görünen ad.
export const REGION_OPTIONS = [
  { value: 'istanbul_avrupa', tr: 'İstanbul (Avrupa)', en: 'Istanbul (Europe)' },
  { value: 'istanbul_anadolu', tr: 'İstanbul (Anadolu)', en: 'Istanbul (Asia)' },
  { value: 'kocaeli', tr: 'Kocaeli', en: 'Kocaeli' },
  { value: 'ankara', tr: 'Ankara', en: 'Ankara' },
  { value: 'izmir', tr: 'İzmir', en: 'Izmir' },
  { value: 'bursa', tr: 'Bursa', en: 'Bursa' },
  { value: 'mersin', tr: 'Mersin', en: 'Mersin' },
  { value: 'adana', tr: 'Adana', en: 'Adana' },
  { value: 'hatay_iskenderun', tr: 'Hatay (İskenderun)', en: 'Hatay (Iskenderun)' },
  { value: 'antalya', tr: 'Antalya', en: 'Antalya' },
  { value: 'konya', tr: 'Konya', en: 'Konya' },
  { value: 'kayseri', tr: 'Kayseri', en: 'Kayseri' },
  { value: 'gaziantep', tr: 'Gaziantep', en: 'Gaziantep' },
  { value: 'samsun', tr: 'Samsun', en: 'Samsun' },
  { value: 'trabzon', tr: 'Trabzon', en: 'Trabzon' },
  { value: 'yurt_disi', tr: 'Yurt Dışı', en: 'Outside Turkey' },
  { value: 'diger', tr: 'Diğer', en: 'Other' },
];

// Bu seçenekler seçilince müşteriden serbest metinle yer bilgisi istenir.
export const REGIONS_WITH_DETAIL = ['diger', 'yurt_disi'];

// E-posta, Google Sheets ve HubSpot için okunur bölge metni: "Diğer: Eskişehir"
export function formatRegion(value?: string, detail?: string): string | undefined {
  if (!value) return undefined;
  const label = REGION_OPTIONS.find((r) => r.value === value)?.tr ?? value;
  const extra = REGIONS_WITH_DETAIL.includes(value) ? detail?.trim() : '';
  return extra ? `${label}: ${extra}` : label;
}
