import Link from 'next/link';
import { Mail, Phone, MapPin, MessageCircle } from 'lucide-react';
import { getTranslations, type Locale } from '@/lib/i18n';
import FooterLogo from './FooterLogo';

export default function Footer({ locale = 'tr' }: { locale?: string }) {
  const t = getTranslations(locale as Locale);
  return (
    <footer className="bg-white text-dark-900 border-t border-gray-200">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Şirket */}
          <div className="flex flex-col items-center md:items-start">
            <FooterLogo />
            <p className="text-sm text-gray-600 text-center md:text-left mb-4 max-w-xs">
              {locale === 'en'
                ? 'New & used CSC-certified shipping containers and global logistics solutions.'
                : 'Sıfır ve ikinci el CSC sertifikalı yük konteynerleri ve küresel lojistik çözümleri.'}
            </p>
            <a
              href="https://wa.me/905427179357"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-green-50 border border-green-200 px-3.5 py-2 text-sm font-semibold text-green-800 hover:bg-green-100 transition-colors"
            >
              <MessageCircle size={17} aria-hidden="true" />
              <span>{locale === 'en' ? 'WhatsApp Support Line' : 'WhatsApp Destek Hattı'}</span>
            </a>
          </div>

          {/* Hizmetler */}
          <div className="text-center md:text-left">
            <p className="text-lg font-display font-bold mb-4 text-dark-900">{t.footer.services}</p>
            <ul className="space-y-2">
              <li>
                <Link href={locale === 'en' ? '/en/services' : `/${locale}/hizmetlerimiz`} className="text-dark-700 hover:text-primary-600 transition-colors">
                  {t.footer.seaTransport}
                </Link>
              </li>
              <li>
                <Link href={locale === 'en' ? '/en/services' : `/${locale}/hizmetlerimiz`} className="text-dark-700 hover:text-primary-600 transition-colors">
                  {t.footer.landTransport}
                </Link>
              </li>
              <li>
                <Link href={locale === 'en' ? '/en/containers-for-sale' : `/${locale}/satilik-konteyner`} className="text-dark-700 hover:text-primary-600 transition-colors">
                  {t.footer.containerSales}
                </Link>
              </li>
              <li>
                <Link href={locale === 'en' ? '/en/cost-calculator' : `/${locale}/maliyet-hesaplayici`} className="text-dark-700 hover:text-primary-600 transition-colors">
                  {locale === 'en' ? 'Cost Calculator' : 'Maliyet Hesaplayıcı'}
                </Link>
              </li>
            </ul>
          </div>

          {/* Kurumsal */}
          <div className="text-center md:text-left">
            <p className="text-lg font-display font-bold mb-4 text-dark-900">{t.footer.corporate}</p>
            <ul className="space-y-2">
              <li>
                <Link href={locale === 'en' ? '/en/about' : `/${locale}/hakkimizda`} className="text-dark-700 hover:text-primary-600 transition-colors">
                  {t.footer.about}
                </Link>
              </li>
              <li>
                <Link href={locale === 'en' ? '/en/contact' : `/${locale}/iletisim`} className="text-dark-700 hover:text-primary-600 transition-colors">
                  {t.footer.contactPage}
                </Link>
              </li>
              <li>
                <Link href={locale === 'en' ? '/en/quote' : `/${locale}/teklif-al`} className="text-dark-700 hover:text-primary-600 transition-colors">
                  {t.footer.getQuote}
                </Link>
              </li>
            </ul>
          </div>

          {/* İletişim */}
          <div className="text-center md:text-left">
            <p className="text-lg font-display font-bold mb-4 text-dark-900">{t.footer.contact}</p>
            <ul className="space-y-3">
              <li className="flex items-center justify-center md:justify-start space-x-3">
                <Phone size={20} className="text-primary-600 flex-shrink-0" aria-hidden="true" />
                <a href="tel:+902122979758" className="text-dark-700 hover:text-primary-600 transition-colors">
                  +90 (212) 297 97 58
                </a>
              </li>
              <li className="flex items-center justify-center md:justify-start space-x-3">
                <Mail size={20} className="text-primary-600 flex-shrink-0" aria-hidden="true" />
                <a href="mailto:info@pekcon.com" className="text-dark-700 hover:text-primary-600 transition-colors">
                  info@pekcon.com
                </a>
              </li>
              <li>
                <Link
                  href={locale === 'en' ? '/en/contact' : `/${locale}/iletisim`}
                  className="flex items-start justify-center md:justify-start space-x-3 group cursor-pointer"
                >
                  <MapPin size={20} className="text-primary-600 mt-1 flex-shrink-0 group-hover:scale-110 transition-transform" aria-hidden="true" />
                  <span className="text-dark-700 group-hover:text-primary-600 transition-colors text-center md:text-left">
                    Dap Vadi, Merkez Mah. Seçkin Sok.<br />
                    No: 2-4A İç Kapı: 172, Z Ofis<br />
                    34406 Kağıthane / İstanbul
                  </span>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-200 mt-8 pt-8 text-center text-gray-600">
          <p>&copy; 2026 {t.footer.copyright}</p>
        </div>
      </div>
    </footer>
  );
}
