import Link from 'next/link';
import { getTranslations, type Locale } from '@/lib/i18n';

export default function CTASection({ locale = 'tr' }: { locale?: Locale }) {
  const t = getTranslations(locale);

  return (
    <section className="py-20 relative overflow-hidden">
      {/* Gradient Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-secondary-600 via-secondary-500 to-accent-600" />

      {/* Pattern Overlay */}
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(255, 255, 255, 0.1) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255, 255, 255, 0.1) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px',
        }}
      />

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 text-center">
        <div>
          <h2 className="text-3xl md:text-5xl font-display font-black text-white mb-6">
            {t.cta.title}
          </h2>
          <p className="text-lg md:text-xl text-white/95 mb-8 max-w-2xl mx-auto">
            {t.cta.description}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href={locale === 'en' ? '/en/quote' : `/${locale}/teklif-al`}
              className="inline-flex items-center justify-center rounded-lg font-bold px-8 py-4 text-lg min-w-[200px] bg-white text-secondary-600 hover:bg-secondary-50 hover:text-secondary-700 transition-all duration-200 shadow-lg"
            >
              {t.cta.button}
            </Link>
            <Link
              href={locale === 'en' ? '/en/contact' : `/${locale}/iletisim`}
              className="inline-flex items-center justify-center rounded-lg font-bold px-8 py-4 text-lg min-w-[200px] bg-secondary-600 border-2 border-white/80 text-white hover:bg-secondary-700 hover:shadow-lg transition-all duration-200"
            >
              {locale === 'tr' ? 'İletişime Geçiniz' : 'Contact Us'}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
