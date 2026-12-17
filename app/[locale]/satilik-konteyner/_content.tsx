import Link from 'next/link';
import Image from 'next/image';
import type { Metadata } from 'next';
import { CheckCircle2, Package, Snowflake, Boxes, ShieldCheck, Clock, Globe2, FileText } from 'lucide-react';
import { type Locale } from '@/lib/i18n';
import type { SalesPriceBoxVariant } from '@/lib/ab-constants';
import JsonLd from '@/components/seo/JsonLd';
import BreadcrumbJsonLd from '@/components/seo/BreadcrumbJsonLd';
import CTASection from '@/components/home/CTASection';
import ABExposureTracker from '@/components/analytics/ABExposureTracker';
import ContainerTypeCards, { type ContainerTypeCard } from '@/components/containers/ContainerTypeCards';
import FloatingStockWhatsAppCard from '@/components/containers/FloatingStockWhatsAppCard';
import { getAllContainerImagesGrouped, type ContainerImageTypeKey } from '@/lib/container-images-db';

export function buildSalesMetadata(locale: Locale): Metadata {
  const isTr = locale === 'tr';
  const canonical = isTr
    ? 'https://pekcon.com/tr/satilik-konteyner'
    : 'https://pekcon.com/en/containers-for-sale';
  return {
    title: isTr
      ? 'Satılık Konteyner Fiyatları – Sıfır & İkinci El | PEKCON'
      : 'Shipping Containers for Sale – New & Used | PEKCON',
    description: isTr
      ? 'Sıfır ve ikinci el 20ft, 40ft, 40 HC, Reefer, Open Top ve Flat Rack satılık konteyner. CSC plakalı, cargo worthy; 24 saatte fiyat teklifi.'
      : 'New and used 20ft, 40ft, 40 HC, Reefer, Open Top and Flat Rack containers for sale. CSC-plated, cargo worthy; price quote in 24 hours.',
    alternates: {
      canonical,
      languages: {
        'tr-TR': 'https://pekcon.com/tr/satilik-konteyner',
        'en-US': 'https://pekcon.com/en/containers-for-sale',
        'x-default': 'https://pekcon.com/tr/satilik-konteyner',
      },
    },
  };
}

type Content = {
  slug: string;
  h1: string;
  heroSub: string;
  ctaQuote: string;
  ctaSpecs: string;
  introTitle: string;
  introBody: string;
  typesTitle: string;
  typesSub: string;
  types: ContainerTypeCard[];
  condTitle: string;
  conditions: { title: string; desc: string }[];
  whyTitle: string;
  why: string[];
  priceTitle: string;
  priceBody: string;
  priceCta: string;
  processTitle: string;
  process: { step: string; title: string; desc: string }[];
  specsLink: string;
  faqTitle: string;
  faq: { q: string; a: string }[];
  quoteHref: string;
  specsHref: string;
};

const ICON = {
  box: <Package size={26} className="text-primary-600" />,
  boxes: <Boxes size={26} className="text-primary-600" />,
  snow: <Snowflake size={26} className="text-cyan-600" />,
};

const WHATSAPP_CHIPS = [
  { id: '20dc', label: "20' DC", trMsg: "Merhaba, 20' DC satılık konteyner güncel fiyatını ve fotoğraflarını öğrenebilir miyim?", enMsg: "Hello, could you share the current price and photos for a 20' DC container?" },
  { id: '40dc', label: "40' DC", trMsg: "Merhaba, 40' DC satılık konteyner güncel fiyatını ve fotoğraflarını öğrenebilir miyim?", enMsg: "Hello, could you share the current price and photos for a 40' DC container?" },
  { id: '40hc', label: "40' HC", trMsg: "Merhaba, 40' HC satılık konteyner güncel fiyatını ve fotoğraflarını öğrenebilir miyim?", enMsg: "Hello, could you share the current price and photos for a 40' HC container?" },
  { id: '45hc', label: "45' HC", trMsg: "Merhaba, 45' HC satılık konteyner güncel fiyatını ve fotoğraflarını öğrenebilir miyim?", enMsg: "Hello, could you share the current price and photos for a 45' HC container?" },
  { id: 'reefer', label: 'Reefer', trMsg: 'Merhaba, Reefer (soğutmalı) satılık konteyner güncel fiyatını ve fotoğraflarını öğrenebilir miyim?', enMsg: 'Hello, could you share the current price and photos for a Reefer container?' },
  { id: 'opentop', label: 'Open Top', trMsg: 'Merhaba, Open Top (üstü açılır) satılık konteyner güncel fiyatını ve fotoğraflarını öğrenebilir miyim?', enMsg: 'Hello, could you share the current price and photos for an Open Top container?' },
  { id: 'flatrack', label: 'Flat Rack', trMsg: 'Merhaba, Flat Rack satılık konteyner güncel fiyatını ve fotoğraflarını öğrenebilir miyim?', enMsg: 'Hello, could you share the current price and photos for a Flat Rack container?' },
];

const WHATSAPP_SVG_PATH =
  'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z';

function resolveImages(
  uploaded: Partial<Record<ContainerImageTypeKey, string[]>>,
  key: ContainerImageTypeKey,
  fallback?: string
): string[] | undefined {
  const custom = uploaded[key];
  if (custom && custom.length > 0) return custom;
  return fallback ? [fallback] : undefined;
}

function buildContent(
  locale: Locale,
  uploaded: Partial<Record<ContainerImageTypeKey, string[]>>
): Content {
  const isTr = locale === 'tr';
  const quoteHref = isTr ? '/tr/teklif-al' : '/en/quote';
  const specsHref = isTr ? '/tr/konteynerler' : '/en/containers';

  if (isTr) {
    return {
      slug: 'satilik-konteyner',
      h1: 'Satılık Konteyner',
      heroSub:
        'Sıfır ve ikinci el satılık gemi konteynerleri — 20ft, 40ft, 40 HC, 45 HC, Reefer, Open Top ve Flat Rack. CSC plakalı, cargo worthy konteynerler için Türkiye genelinde ve 100+ ülkeye hızlı tedarik.',
      ctaQuote: 'Hemen Teklif Al',
      ctaSpecs: 'Konteyner Ölçüleri',
      introTitle: 'Her İhtiyaca Uygun Satılık Konteyner',
      introBody:
        'PEKCON olarak armatörlerden ihracatçılara, kurumsal firmalardan bireysel alıcılara kadar her ölçekte satılık konteyner tedarik ediyoruz. Standart kuru yük konteynerlerinden soğutmalı (reefer), üstü açılır (open top) ve flat rack gibi özel tiplere kadar geniş bir stok ağına sahibiz. Tüm konteynerlerimiz uluslararası taşımacılığa uygun (cargo worthy), su geçirmez (wind & watertight) ve CSC sertifikalıdır.',
      typesTitle: 'Satılık Konteyner Tipleri',
      typesSub: 'İhtiyacınıza en uygun tipi seçin; detaylı ölçüler için ölçü tablomuza göz atın.',
      types: [
        { icon: ICON.box, name: "20' DC (Standart)", images: resolveImages(uploaded, '20DC', '/20.webp'), type: '20DC', desc: 'En yaygın tip; genel kuru yük için ideal. ~33 m³ hacim, ~28 ton yük kapasitesi.' },
        { icon: ICON.box, name: "40' DC (Standart)", images: resolveImages(uploaded, '40DC', '/40.webp'), type: '40DC', desc: 'Hacimli yükler için uzun gövde. ~68 m³ hacim, geniş taban alanı.' },
        { icon: ICON.boxes, name: "40' HC (High Cube)", images: resolveImages(uploaded, '40HC', '/40h.webp'), type: '40HC', desc: '30 cm ekstra yükseklik, ~76 m³ hacim. Hacimli ama hafif yükler için ideal.' },
        { icon: ICON.boxes, name: "45' HC", images: resolveImages(uploaded, '45HC', '/konteyner/kart/45hc.webp'), type: '45HC', desc: 'Maksimum hacim (~86 m³) ve ekstra uzunluk. Büyük hacimli sevkiyatlar için.' },
        { icon: ICON.snow, name: "40' Reefer (Soğutmalı)", images: resolveImages(uploaded, '40REEFER', '/konteyner/kart/40rf.webp'), type: '40REEFER', desc: '-30°C / +30°C sıcaklık kontrolü. Gıda ve ısıya duyarlı yükler için.' },
        { icon: ICON.box, name: "Open Top (Üstü Açılır)", images: resolveImages(uploaded, 'OPENTOP', '/konteyner/kart/40ot.webp'), type: 'OPENTOP', desc: 'Vinçle üstten yükleme; kapıdan geçmeyen yüksek yükler için.' },
        { icon: ICON.boxes, name: 'Flat Rack', images: resolveImages(uploaded, 'FLATRACK', '/konteyner/kart/40fr.webp'), type: 'FLATRACK', desc: 'Yanları açık platform; makine, boru, mermer gibi gabari dışı ağır yükler için.' },
      ],
      condTitle: 'Sıfır mı, İkinci El mi?',
      conditions: [
        {
          title: 'Sıfır / Üretim Konteyner',
          desc: 'Hiç kullanılmamış, fabrika çıkışlı konteynerler. Uzun ömür, kusursuz görünüm ve modifikasyona uygunluk arayanlar için en iyi seçim.',
        },
        {
          title: 'İkinci El / Kullanılmış Konteyner',
          desc: 'Uygun maliyetli, CSC plakalı ve cargo worthy sertifikalı kullanılmış konteynerler. Depolama ve tek yön taşımacılık için ekonomik çözüm.',
        },
      ],
      whyTitle: 'Neden PEKCON’dan Satılık Konteyner?',
      why: [
        'CSC plakalı, wind & watertight ve cargo worthy sertifikalı konteynerler',
        'Sıfır ve ikinci el seçenekleriyle her bütçeye uygun stok',
        '24 saat içinde net teklif, hazır stoktan 2–5 iş gününde teslime hazır',
        'Türkiye genelinde ve 100+ ülkeye lojistik desteğiyle tedarik',
        '15 yılı aşkın tecrübe ve küresel depo ağı',
      ],
      priceTitle: 'Satılık Konteyner Fiyatları',
      priceBody:
        'Konteyner fiyatları; tipe (20ft / 40ft / HC / Reefer vb.), kondisyona (sıfır / ikinci el), adete ve depo lokasyonuna göre değişir; fiyatlarımıza nakliye dahil değildir. Piyasa koşullarına göre güncel ve şeffaf fiyatı size özel teklif olarak iletiyoruz — formu doldurun, 24 saat içinde dönüş yapalım.',
      priceCta: 'Fiyat Teklifi Al',
      processTitle: 'Satın Alma Süreci',
      process: [
        { step: '1', title: 'Talebinizi İletin', desc: 'Tip, adet, kondisyon ve teslimat lokasyonunu formla paylaşın.' },
        { step: '2', title: 'Teklifinizi Alın', desc: 'Uzman ekibimiz 24 saat içinde size özel fiyat teklifi hazırlar.' },
        { step: '3', title: 'Teslim', desc: 'Onay sonrası hazır stoktaki konteyner 2–5 iş günü içinde size en yakın depomuzda teslime hazır olur.' },
      ],
      specsLink: 'Tüm konteyner ölçüleri ve teknik tablosunu inceleyin',
      faqTitle: 'Satılık Konteyner Hakkında Sık Sorulanlar',
      faq: [
        {
          q: 'Sıfır ve ikinci el konteyner arasındaki fark nedir?',
          a: 'Sıfır (üretim) konteyner hiç kullanılmamış, fabrika çıkışlıdır; uzun ömür, kusursuz görünüm ve modifikasyon için en iyi seçimdir. İkinci el konteyner daha uygun maliyetlidir; PEKCON’un ikinci el konteynerleri CSC plakalı ve cargo worthy sertifikalıdır, depolama ve tek yön taşımacılık için ekonomik bir çözümdür.',
        },
        {
          q: "20'lik mi 40'lık mı konteyner almalıyım?",
          a: "20' DC yaklaşık 33 m³ hacim ve 28 ton civarı yük kapasitesiyle ağır ve genel kuru yük için idealdir. 40' DC yaklaşık 68 m³ hacim sunar; hacimli yükler için uygundur. Hacimli ama hafif yükler için 30 cm daha yüksek olan 40' HC (~76 m³) tercih edilir. Tüm ölçüler için konteyner ölçüleri sayfamıza bakabilirsiniz.",
        },
        {
          q: "40' DC ile 40' HC konteyner arasındaki ebat farkı nedir?",
          a: "İkisinin de uzunluğu (dış 12,19 m / iç 12,03 m) ve genişliği (dış 2,44 m / iç 2,35 m) aynıdır; temel fark yüksekliktedir. Standart 40' DC'nin dış yüksekliği 2,59 m (iç 2,39 m, kapı yüksekliği 2,28 m) iken 40' HC (High Cube) dış 2,90 m (iç 2,70 m, kapı yüksekliği 2,58 m) yüksekliğindedir. Bu yaklaşık 30 cm'lik ekstra yükseklik, 40' HC'ye 67,7 m³ yerine 76,3 m³ (+8,6 m³) iç hacim kazandırır; hacimli veya yüksek istiflenen yükler için 40' HC tercih edilir.",
        },
        {
          q: "40' HC ile 45' HC konteyner arasındaki ebat farkı nedir?",
          a: "Her ikisi de High Cube olduğu için yükseklikleri (dış 2,90 m / iç 2,70 m, kapı 2,58 m) ve iç genişlikleri (2,35 m) aynıdır; temel fark uzunluktadır. 40' HC'nin dış uzunluğu 12,19 m (iç 12,03 m) iken 45' HC'nin dış uzunluğu 13,72 m (iç 13,56 m)'dir — yani yaklaşık 1,53 metre daha uzundur. Bu fark sayesinde 45' HC, 76,3 m³ yerine 86 m³ (~10 m³ ekstra) hacim sunar ve Euro palet kapasitesini 25'ten 27'ye çıkarır; maksimum hacim gereken sevkiyatlar ve geniş depolama için idealdir.",
        },
        {
          q: 'İkinci el konteyner alırken nelere dikkat etmeliyim?',
          a: 'Konteynerin CSC plakasının bulunmasına, su ve rüzgar geçirmez (wind & watertight) olmasına ve taşımacılığa uygun (cargo worthy) durumda olmasına dikkat edin. Satın almadan önce güncel stok fotoğraflarını WhatsApp üzerinden gönderiyoruz; konteyneri görerek karar verebilirsiniz.',
        },
        {
          q: 'Satılık konteyner ne kadar sürede teslim edilir?',
          a: 'Teklifiniz 24 saat içinde hazırlanır. Onayın ardından hazır stoktaki konteynerler 2–5 iş günü içinde size en yakın depomuzda teslime hazır olur. Fiyatlarımıza nakliye dahil değildir. Sıfır üretim veya özel talepler için süre siparişe göre belirlenir.',
        },
        {
          q: 'Konteyneri depo olarak kullanabilir miyim?',
          a: 'Evet. Su geçirmez yapısı sayesinde ikinci el konteynerler şantiye, tarım, işletme ve kişisel depolama için sık tercih edilen, ekonomik bir çözümdür.',
        },
      ],
      quoteHref,
      specsHref,
    };
  }

  return {
    slug: 'containers-for-sale',
    h1: 'Shipping Containers for Sale',
    heroSub:
      'New and used shipping containers for sale — 20ft, 40ft, 40 HC, 45 HC, Reefer, Open Top and Flat Rack. CSC-plated, cargo-worthy units with fast supply across Türkiye and to 100+ countries.',
    ctaQuote: 'Get a Quote',
    ctaSpecs: 'Container Dimensions',
    introTitle: 'Containers for Sale for Every Need',
    introBody:
      'PEKCON supplies containers for sale at every scale — from shipowners and exporters to corporate and individual buyers. Our stock ranges from standard dry cargo containers to special types such as reefer, open top and flat rack. All our containers are cargo worthy, wind & watertight and CSC certified for international transport.',
    typesTitle: 'Container Types for Sale',
    typesSub: 'Choose the type that fits your need; see our dimensions table for full specs.',
    types: [
      { icon: ICON.box, name: "20' DC (Standard)", images: resolveImages(uploaded, '20DC', '/20.webp'), type: '20DC', desc: 'The most common type; ideal for general dry cargo. ~33 m³ volume, ~28 t payload.' },
      { icon: ICON.box, name: "40' DC (Standard)", images: resolveImages(uploaded, '40DC', '/40.webp'), type: '40DC', desc: 'Long body for voluminous cargo. ~68 m³ volume, large floor area.' },
      { icon: ICON.boxes, name: "40' HC (High Cube)", images: resolveImages(uploaded, '40HC', '/40h.webp'), type: '40HC', desc: '30 cm extra height, ~76 m³ volume. Ideal for voluminous but light cargo.' },
      { icon: ICON.boxes, name: "45' HC", images: resolveImages(uploaded, '45HC', '/konteyner/kart/45hc.webp'), type: '45HC', desc: 'Maximum volume (~86 m³) and extra length. For large-volume shipments.' },
      { icon: ICON.snow, name: "40' Reefer", images: resolveImages(uploaded, '40REEFER', '/konteyner/kart/40rf.webp'), type: '40REEFER', desc: '-30°C / +30°C temperature control. For food and heat-sensitive cargo.' },
      { icon: ICON.box, name: 'Open Top', images: resolveImages(uploaded, 'OPENTOP', '/konteyner/kart/40ot.webp'), type: 'OPENTOP', desc: 'Top loading by crane; for tall cargo that will not pass through the doors.' },
      { icon: ICON.boxes, name: 'Flat Rack', images: resolveImages(uploaded, 'FLATRACK', '/konteyner/kart/40fr.webp'), type: 'FLATRACK', desc: 'Open platform; for out-of-gauge heavy loads such as machinery, pipes and marble.' },
    ],
    condTitle: 'New or Used?',
    conditions: [
      {
        title: 'New / One-Trip Container',
        desc: 'Factory-fresh, never-used containers. The best choice for long life, flawless appearance and suitability for modification.',
      },
      {
        title: 'Used Container',
        desc: 'Cost-effective, CSC-plated and cargo-worthy certified used containers. An economical solution for storage and one-way transport.',
      },
    ],
    whyTitle: 'Why Buy Containers from PEKCON?',
    why: [
      'CSC-plated, wind & watertight and cargo-worthy certified containers',
      'New and used options to suit every budget',
      'Clear quote within 24 hours, ready for handover in 2–5 business days from stock',
      'Supply across Türkiye and to 100+ countries with logistics support',
      'Over 15 years of experience and a global depot network',
    ],
    priceTitle: 'Shipping Container Prices',
    priceBody:
      'Container prices vary by type (20ft / 40ft / HC / Reefer etc.), condition (new / used), quantity and depot location; prices exclude transport. We provide an up-to-date, transparent price as a tailored quote — fill in the form and we will respond within 24 hours.',
    priceCta: 'Request a Price Quote',
    processTitle: 'Buying Process',
    process: [
      { step: '1', title: 'Send Your Request', desc: 'Share the type, quantity, condition and delivery location via the form.' },
      { step: '2', title: 'Receive Your Quote', desc: 'Our team prepares a tailored price quote within 24 hours.' },
      { step: '3', title: 'Handover', desc: 'After approval, the in-stock container is ready for handover at our depot nearest to you within 2–5 business days.' },
    ],
    specsLink: 'See the full container dimensions and technical table',
    faqTitle: 'Containers for Sale: Frequently Asked Questions',
    faq: [
      {
        q: 'What is the difference between a new and a used container?',
        a: 'A new (one-trip) container is factory-fresh and never used — the best choice for long life, flawless appearance and modification. A used container is more cost-effective; PEKCON’s used containers are CSC-plated and cargo-worthy certified, an economical solution for storage and one-way transport.',
      },
      {
        q: 'Should I buy a 20ft or a 40ft container?',
        a: "A 20' DC offers about 33 m³ and roughly 28 t payload, ideal for heavy and general dry cargo. A 40' DC offers about 68 m³ for voluminous cargo. For voluminous but light cargo, the 40' HC is 30 cm taller (~76 m³). See our container dimensions page for full specs.",
      },
      {
        q: "What is the size difference between a 40' DC and a 40' HC container?",
        a: "Both share the same length (12.19 m external / 12.03 m internal) and width (2.44 m external / 2.35 m internal); the key difference is height. A standard 40' DC is 2.59 m tall externally (2.39 m internal, 2.28 m door height), whereas a 40' HC (High Cube) is 2.90 m tall externally (2.70 m internal, 2.58 m door height). That extra ~30 cm increases internal volume from 67.7 m³ to 76.3 m³ (+8.6 m³), making the 40' HC ideal for tall or bulky loads.",
      },
      {
        q: "What is the size difference between a 40' HC and a 45' HC container?",
        a: "Both are High Cube units with the same height (2.90 m external / 2.70 m internal, 2.58 m door height) and internal width (2.35 m); the main difference is length. A 40' HC is 12.19 m long externally (12.03 m internal), while a 45' HC is 13.72 m externally (13.56 m internal) — roughly 1.53 m longer. This adds nearly 10 m³ of volume (86 m³ vs 76.3 m³) and raises Euro pallet capacity from 25 to 27, ideal for maximum-volume shipments and spacious storage.",
      },
      {
        q: 'What should I check when buying a used container?',
        a: 'Make sure it has a CSC plate, is wind & watertight and is cargo worthy. Before you buy, we send current stock photos on WhatsApp so you can decide having seen the container.',
      },
      {
        q: 'How long does delivery take?',
        a: 'Your quote is prepared within 24 hours. After approval, in-stock containers are ready for handover at our depot nearest to you within 2–5 business days. Prices exclude transport. Factory-new or custom orders are scheduled per order.',
      },
      {
        q: 'Can I use a container for storage?',
        a: 'Yes. Being watertight, used containers are a popular, economical storage solution for construction sites, farms, businesses and personal use.',
      },
    ],
    quoteHref,
    specsHref,
  };
}

export default async function ContainersForSaleContent({
  locale,
  priceBoxVariant = 'control',
}: {
  locale: Locale;
  priceBoxVariant?: SalesPriceBoxVariant;
}) {
  const uploadedUrls: Partial<Record<ContainerImageTypeKey, string[]>> = {};
  try {
    const grouped = await getAllContainerImagesGrouped();
    for (const [key, list] of Object.entries(grouped)) {
      uploadedUrls[key as ContainerImageTypeKey] = list.map((img) => img.url);
    }
  } catch (err) {
    console.error('[ContainersForSaleContent] Failed to load container images:', err);
  }
  const c = buildContent(locale, uploadedUrls);
  const baseUrl = 'https://pekcon.com';
  const isWhatsAppFirst = priceBoxVariant === 'whatsapp-first';

  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: locale === 'tr' ? 'Satılık Konteyner (Sıfır & İkinci El)' : 'Shipping Containers for Sale (New & Used)',
    serviceType: locale === 'tr' ? 'Konteyner Satışı' : 'Container Sales',
    provider: {
      '@type': 'Organization',
      name: 'PEKCON Container & Logistics',
      url: `${baseUrl}/${locale}`,
    },
    areaServed: { '@type': 'Place', name: 'Worldwide' },
    description: c.heroSub,
    url: `${baseUrl}/${c.slug === 'satilik-konteyner' ? 'tr/satilik-konteyner' : 'en/containers-for-sale'}`,
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: c.faq.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };

  const defaultWaHref = `https://wa.me/905427179357?text=${encodeURIComponent(
    locale === 'tr'
      ? 'Merhaba, güncel konteyner fiyatlarını öğrenmek istiyorum.'
      : 'Hello, I would like to learn the current container prices.'
  )}`;

  return (
    <div className="min-h-screen bg-white">
      <ABExposureTracker experimentKey="sales-price-box-test" variant={priceBoxVariant} />
      <JsonLd data={serviceSchema} />
      <JsonLd data={faqSchema} />
      <BreadcrumbJsonLd locale={locale} slug={c.slug} />

      {/* Hero */}
      <section className="relative overflow-hidden bg-dark-900 pt-12 md:pt-16 pb-16 px-4">
        <Image
          src="/satilik-konteyner-hero.jpg"
          alt=""
          fill
          preload
          loading="eager"
          fetchPriority="high"
          quality={60}
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/55 to-black/70" />
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.12) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
        <div className="relative z-10 max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-display font-black text-white mb-5">{c.h1}</h1>
          <p className="text-base md:text-xl text-white/90 max-w-3xl mx-auto mb-8">{c.heroSub}</p>

          {isWhatsAppFirst ? (
            <>
              {/* Varyant B: WhatsApp öncelikli fiyat kutusu + hızlı tip seçimi */}
              <div className="mx-auto max-w-2xl rounded-2xl bg-white/95 border-2 border-green-400 shadow-2xl p-5 sm:p-6 text-left">
                {/* Mobilde de tek satır: rozetin uzun kısmı yalnızca sm+ ekranda */}
                <div className="flex flex-wrap min-[360px]:flex-nowrap items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center gap-2 rounded-full bg-green-100 text-green-800 text-xs font-bold px-3 py-1 whitespace-nowrap">
                    <span className="w-2 h-2 rounded-full bg-green-600 animate-pulse" aria-hidden="true" />
                    {locale === 'tr' ? 'Stoklar Güncel' : 'Live Stock'}
                    <span className="hidden sm:inline">
                      {locale === 'tr' ? '• 2 Dakikada Fiyat & Fotoğraf' : '• Price & Photos in 2 Min'}
                    </span>
                  </span>
                  <span className="text-xs font-medium text-gray-500 whitespace-nowrap">
                    {locale === 'tr' ? 'Hangi boyu arıyorsunuz?' : 'Which size do you need?'}
                  </span>
                </div>

                {/* 7 tip: üstte 4, altta 3 (teklif formundaki düzenle aynı) */}
                <div className="grid grid-cols-12 gap-1.5 sm:gap-2 mb-4">
                  {WHATSAPP_CHIPS.map((chip, i) => (
                    <a
                      key={chip.id}
                      href={`https://wa.me/905427179357?text=${encodeURIComponent(locale === 'tr' ? chip.trMsg : chip.enMsg)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cta-location={`price_box_chip_${chip.id}`}
                      className={`${i < 4 ? 'col-span-3' : 'col-span-4'} flex items-center justify-center rounded-xl border border-green-200 bg-green-50/70 hover:bg-green-100 hover:border-green-400 text-dark-900 font-bold text-sm whitespace-nowrap py-3 sm:py-2.5 px-1 sm:px-3 transition-colors`}
                    >
                      <span>{chip.label}</span>
                    </a>
                  ))}
                </div>

                <a
                  href={defaultWaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cta-location="price_box_hero"
                  className="w-full inline-flex items-center justify-center gap-2.5 rounded-xl bg-green-700 hover:bg-green-800 text-white font-bold text-[15px] sm:text-base min-[360px]:whitespace-nowrap px-4 sm:px-6 py-3.5 shadow-md transition-colors"
                >
                  <svg viewBox="0 0 24 24" className="w-5 h-5 flex-shrink-0" fill="currentColor" aria-hidden="true">
                    <path d={WHATSAPP_SVG_PATH} />
                  </svg>
                  {locale === 'tr' ? "WhatsApp'tan Hemen Fiyat Al" : 'Get Price on WhatsApp Now'}
                </a>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href={c.quoteHref}
                  className="inline-flex items-center gap-2 bg-secondary-500 border border-secondary-500 text-white hover:bg-secondary-600 font-semibold text-sm px-6 py-2.5 rounded-xl shadow transition-all"
                >
                  <FileText size={16} /> {c.ctaQuote}
                </Link>
                <Link
                  href={c.specsHref}
                  className="inline-flex items-center gap-2 bg-white/95 text-secondary-600 hover:bg-white font-semibold text-sm px-6 py-2.5 rounded-xl shadow transition-all"
                >
                  <Boxes size={16} /> {c.ctaSpecs}
                </Link>
              </div>
            </>
          ) : (
            <>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link
                  href={c.quoteHref}
                  className="inline-flex items-center gap-2 bg-secondary-500 border border-secondary-500 text-white hover:bg-secondary-600 hover:border-secondary-600 font-bold text-base px-8 py-3.5 rounded-xl shadow-lg transition-all hover:scale-[1.02]"
                >
                  <FileText size={18} /> {c.ctaQuote}
                </Link>
                <Link
                  href={c.specsHref}
                  className="inline-flex items-center gap-2 bg-white text-secondary-600 hover:bg-gray-100 font-bold text-base px-8 py-3.5 rounded-xl shadow-lg transition-all hover:scale-[1.02]"
                >
                  <Boxes size={18} /> {c.ctaSpecs}
                </Link>
              </div>

              {/* Fiyat kutusu — fiyat arayan (çoğu mobil) ziyaretçiye ilk ekranda hızlı yol */}
              <div className="mt-6 mx-auto max-w-xl rounded-2xl bg-white/95 border border-green-200 shadow-lg px-4 py-4 sm:px-5 flex flex-col sm:flex-row items-center gap-3 text-center sm:text-left">
                <div className="flex-1 min-w-0">
                  <p className="text-dark-900 font-bold text-base leading-snug">
                    {locale === 'tr' ? "Güncel fiyatı 2 dakikada WhatsApp'tan öğrenin" : 'Get the current price on WhatsApp in 2 minutes'}
                  </p>
                  <p className="text-gray-600 text-sm leading-snug mt-0.5">
                    {locale === 'tr'
                      ? 'Stoklarımız anlık değişiyor; güncel fotoğraf ve fiyatı hemen gönderelim.'
                      : 'Our stock changes constantly; we will send current photos and prices right away.'}
                  </p>
                </div>
                <a
                  href={defaultWaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cta-location="price_box_hero"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-green-700 hover:bg-green-800 text-white font-semibold text-[15px] px-5 py-3 transition-colors whitespace-nowrap"
                >
                  <svg viewBox="0 0 24 24" className="w-5 h-5 flex-shrink-0" fill="currentColor" aria-hidden="true">
                    <path d={WHATSAPP_SVG_PATH} />
                  </svg>
                  {locale === 'tr' ? 'Fiyatı Öğren' : 'Get Price'}
                </a>
              </div>
            </>
          )}
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 py-16 md:py-20 space-y-20">
        {/* Intro */}
        <section className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-display font-black text-dark-900 mb-4">{c.introTitle}</h2>
          <p className="text-base md:text-lg text-dark-700 leading-relaxed">{c.introBody}</p>
        </section>

        {/* Types */}
        <section>
          <div className="text-center mb-10">
            <h2 className="text-3xl md:text-4xl font-display font-black text-dark-900 mb-3">{c.typesTitle}</h2>
            <p className="text-base md:text-lg text-dark-700 max-w-2xl mx-auto">{c.typesSub}</p>
          </div>
          <ContainerTypeCards types={c.types} locale={locale} />
          <div className="text-center mt-8">
            <Link href={c.specsHref} className="text-primary-600 font-semibold hover:text-primary-700 underline underline-offset-4">
              {c.specsLink} →
            </Link>
          </div>
        </section>

        {/* New vs Used */}
        <section>
          <h2 className="text-3xl md:text-4xl font-display font-black text-dark-900 text-center mb-10">{c.condTitle}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-4xl mx-auto">
            {c.conditions.map((cond) => (
              <div key={cond.title} className="bg-gradient-to-br from-gray-50 to-white rounded-2xl border border-gray-200 p-6">
                <h3 className="font-bold text-dark-900 text-xl mb-2">{cond.title}</h3>
                <p className="text-sm md:text-base text-gray-600 leading-relaxed">{cond.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Why PEKCON */}
        <section className="bg-gray-50 rounded-3xl p-8 md:p-12">
          <h2 className="text-3xl md:text-4xl font-display font-black text-dark-900 text-center mb-8">{c.whyTitle}</h2>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl mx-auto">
            {c.why.map((item) => (
              <li key={item} className="flex items-start gap-3">
                <CheckCircle2 size={22} className="text-secondary-500 flex-shrink-0 mt-0.5" />
                <span className="text-dark-700">{item}</span>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap justify-center gap-6 mt-10 text-dark-600">
            <span className="inline-flex items-center gap-2"><ShieldCheck size={20} className="text-primary-600" /> CSC / Cargo Worthy</span>
            <span className="inline-flex items-center gap-2"><Clock size={20} className="text-primary-600" /> {locale === 'tr' ? '2–5 iş gününde hazır' : 'Ready in 2–5 business days'}</span>
            <span className="inline-flex items-center gap-2"><Globe2 size={20} className="text-primary-600" /> 100+ {locale === 'tr' ? 'ülke' : 'countries'}</span>
          </div>
        </section>

        {/* Price / Quote */}
        <section className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-display font-black text-dark-900 mb-4">{c.priceTitle}</h2>
          <p className="text-base md:text-lg text-dark-700 leading-relaxed mb-8">{c.priceBody}</p>
          <Link
            href={c.quoteHref}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-secondary-500 to-secondary-600 hover:from-secondary-600 hover:to-secondary-700 text-white font-bold text-base px-8 py-4 rounded-xl shadow-md transition-all hover:scale-[1.02]"
          >
            <FileText size={18} /> {c.priceCta}
          </Link>
        </section>

        {/* Process */}
        <section>
          <h2 className="text-3xl md:text-4xl font-display font-black text-dark-900 text-center mb-10">{c.processTitle}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-4xl mx-auto">
            {c.process.map((p) => (
              <div key={p.step} className="relative bg-white rounded-2xl border border-gray-200 p-6 text-center">
                <div className="w-12 h-12 mx-auto rounded-full bg-primary-600 text-white font-black text-xl flex items-center justify-center mb-4">
                  {p.step}
                </div>
                <h3 className="font-bold text-dark-900 text-lg mb-2">{p.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{p.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section className="max-w-4xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-display font-black text-dark-900 text-center mb-10">{c.faqTitle}</h2>
          <div className="space-y-3">
            {c.faq.map((item) => (
              <details
                key={item.q}
                className="group bg-white rounded-xl border border-gray-200 hover:border-primary-300 transition-colors overflow-hidden"
              >
                <summary className="cursor-pointer list-none px-5 py-4 flex items-center justify-between font-semibold text-dark-900 text-base md:text-lg select-none">
                  <span>{item.q}</span>
                  <span className="ml-4 text-primary-600 text-2xl leading-none transition-transform group-open:rotate-45">+</span>
                </summary>
                <div className="px-5 pb-5 pt-0 text-gray-700 leading-relaxed">{item.a}</div>
              </details>
            ))}
          </div>
        </section>
      </div>

      <CTASection locale={locale} />
      <FloatingStockWhatsAppCard locale={locale} desktopOnly />
    </div>
  );
}
