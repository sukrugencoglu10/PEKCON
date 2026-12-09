import Link from 'next/link';
import { Mail, Phone, MapPin } from 'lucide-react';
import { getTranslations, type Locale } from '@/lib/i18n';
import type { Metadata } from 'next';
import JsonLd from '@/components/seo/JsonLd';
import BreadcrumbJsonLd from '@/components/seo/BreadcrumbJsonLd';

// ISR: Revalidate every 1 hour
export const revalidate = 3600;

const WHATSAPP_SVG_PATH =
  'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z';

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  if (locale === 'tr') {
    return {
      title: 'İletişim | Konteyner Fiyatı Öğren & Teklif Al | PEKCON',
      description: 'PEKCON ile iletişime geçin. Konteyner satış ve lojistik hizmetleri için teklif alın. 7/24 WhatsApp destek: 0542 717 93 57.',
      alternates: { canonical: 'https://pekcon.com/tr/iletisim', languages: { 'tr-TR': 'https://pekcon.com/tr/iletisim', 'en-US': 'https://pekcon.com/en/contact', 'x-default': 'https://pekcon.com/tr/iletisim' } },
      openGraph: {
        title: 'İletişim | Konteyner Fiyatı Öğren & Teklif Al | PEKCON',
        description: 'Konteyner satış ve lojistik hizmetleri için teklif alın. 7/24 WhatsApp destek.',
        url: 'https://pekcon.com/tr/iletisim',
        siteName: 'PEKCON Container & Logistics',
        type: 'website',
      },
    };
  }
  return {
    title: 'Contact Us | Get Container Price & Quote | PEKCON',
    description: 'Contact PEKCON for container sales and logistics services. Get a free quote. 24/7 WhatsApp support: +90 542 717 93 57.',
    alternates: { canonical: 'https://pekcon.com/en/contact', languages: { 'tr-TR': 'https://pekcon.com/tr/iletisim', 'en-US': 'https://pekcon.com/en/contact', 'x-default': 'https://pekcon.com/tr/iletisim' } },
    openGraph: {
      title: 'Contact Us | Get Container Price & Quote | PEKCON',
      description: 'Get a free quote for container sales and logistics services.',
      url: 'https://pekcon.com/en/contact',
      siteName: 'PEKCON Container & Logistics',
      type: 'website',
    },
  };
}

export default async function ContactPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const t = getTranslations(locale);

  const localBusinessSchema = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: 'PEKCON Container & Logistics',
    url: 'https://pekcon.com',
    telephone: '+902122979758',
    email: 'info@pekcon.com',
    image: 'https://pekcon.com/x2.webp',
    logo: 'https://pekcon.com/logo.png',
    description: locale === 'tr'
      ? 'PEKCON, İstanbul Kağıthane merkezli konteyner satış ve lojistik çözüm ortağıdır.'
      : 'PEKCON is an Istanbul-based container sales and logistics solutions provider.',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Kağıthane',
      addressLocality: 'İstanbul',
      addressRegion: 'İstanbul',
      addressCountry: 'TR',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 41.0772,
      longitude: 28.9784,
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '09:00',
        closes: '18:00',
      },
    ],
    contactPoint: [
      {
        '@type': 'ContactPoint',
        telephone: '+902122979758',
        contactType: 'customer service',
        areaServed: 'TR',
        availableLanguage: ['Turkish', 'English'],
      },
      {
        '@type': 'ContactPoint',
        telephone: '+905427179357',
        contactType: 'customer service',
        contactOption: 'TollFree',
        availableLanguage: ['Turkish'],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-24 md:pt-32 pb-20">
      <JsonLd data={localBusinessSchema} />
      <BreadcrumbJsonLd locale={locale} slug="iletisim" />
      <div className="container mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-display font-black text-dark-900 mb-4">
            {t.contactPage.title}
          </h1>
          <p className="text-lg text-dark-700">
            {t.contactPage.subtitle}
          </p>
        </div>

        {/* Hızlı iletişim: sayfanın ilk ekranında büyük WhatsApp + telefon */}
        <div className="max-w-3xl mx-auto mb-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <a
              href={`https://wa.me/905427179357?text=${encodeURIComponent(
                locale === 'tr'
                  ? 'Merhaba, konteyner fiyatları hakkında bilgi almak istiyorum.'
                  : 'Hello, I would like to get information about container prices.'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              data-cta-location="contact_page_hero_whatsapp"
              className="flex items-center gap-4 rounded-2xl bg-green-700 hover:bg-green-800 text-white px-6 py-5 shadow-lg transition-colors"
            >
              <svg viewBox="0 0 24 24" className="w-10 h-10 flex-shrink-0" fill="currentColor" aria-hidden="true">
                <path d={WHATSAPP_SVG_PATH} />
              </svg>
              <span className="text-left">
                <span className="block text-lg font-bold leading-tight">
                  {locale === 'tr' ? "WhatsApp'tan Yazın" : 'Message on WhatsApp'}
                </span>
                <span className="block text-sm text-white/85">
                  0542 717 93 57 · {locale === 'tr' ? '7/24 fiyat & fotoğraf' : 'Price & photos 24/7'}
                </span>
              </span>
            </a>
            <a
              href="tel:+902122979758"
              data-cta-location="contact_page_hero_phone"
              className="flex items-center gap-4 rounded-2xl bg-primary-600 hover:bg-primary-700 text-white px-6 py-5 shadow-lg transition-colors"
            >
              <Phone className="w-10 h-10 flex-shrink-0" aria-hidden="true" />
              <span className="text-left">
                <span className="block text-lg font-bold leading-tight">
                  {locale === 'tr' ? 'Hemen Arayın' : 'Call Us Now'}
                </span>
                <span className="block text-sm text-white/85">
                  +90 (212) 297 97 58 · {locale === 'tr' ? 'Hafta içi 09:00–18:00' : 'Weekdays 09:00–18:00'}
                </span>
              </span>
            </a>
          </div>
          <p className="text-center text-sm text-dark-600 mt-4">
            {locale === 'tr' ? 'Yazılı teklif mi istiyorsunuz? ' : 'Prefer a written quote? '}
            <Link
              href={locale === 'tr' ? '/tr/teklif-al' : '/en/quote'}
              className="font-semibold text-primary-600 underline underline-offset-4 hover:text-primary-700"
            >
              {locale === 'tr' ? 'Teklif formunu doldurun →' : 'Fill in the quote form →'}
            </Link>
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {/* Phone */}
          <div className="bg-white rounded-2xl p-8 shadow-lg text-center">
            <div className="w-16 h-16 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Phone className="w-8 h-8 text-primary-500" />
            </div>
            <h3 className="text-xl font-display font-bold text-dark-900 mb-2">{t.contactPage.phone}</h3>
            <a
              href="tel:+902122979758"
              data-cta-location="contact_page_card"
              className="text-primary-500 hover:text-primary-600 font-medium"
            >
              +90 (212) 297 97 58
            </a>
          </div>

          {/* Email */}
          <div className="bg-white rounded-2xl p-8 shadow-lg text-center">
            <div className="w-16 h-16 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Mail className="w-8 h-8 text-primary-500" />
            </div>
            <h3 className="text-xl font-display font-bold text-dark-900 mb-2">{t.contactPage.email}</h3>
            <a
              href="mailto:info@pekcon.com"
              className="text-primary-500 hover:text-primary-600 font-medium"
            >
              info@pekcon.com
            </a>
          </div>

          {/* Address */}
          <div className="bg-white rounded-2xl p-8 shadow-lg text-center">
            <div className="w-16 h-16 rounded-xl flex items-center justify-center mx-auto mb-4">
              <MapPin className="w-8 h-8 text-primary-500" />
            </div>
            <h3 className="text-xl font-display font-bold text-dark-900 mb-2">{t.contactPage.address}</h3>
            <p className="text-dark-700">
              {t.contactPage.addressLine}
            </p>
          </div>
        </div>

        <div className="max-w-6xl mx-auto mt-12">
          <div className="bg-white rounded-2xl overflow-hidden shadow-lg">
            <iframe
              src="https://maps.google.com/maps?q=3XGC%2BVQ%20Ka%C4%9F%C4%B1thane,%20%C4%B0stanbul&t=&z=15&ie=UTF8&iwloc=&output=embed"
              width="100%"
              height="450"
              className="border-0"
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="PEKCON Kağıthane Office Location"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
