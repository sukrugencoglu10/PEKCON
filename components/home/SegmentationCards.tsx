import { Building2, User } from 'lucide-react';
import Link from 'next/link';
import { type Locale } from '@/lib/i18n';

export default function SegmentationCards({ locale = 'tr' }: { locale?: Locale }) {
  const cards = [
    {
      id: 'corporate',
      title: locale === 'tr' ? 'Kurumsal Çözümler' : 'Corporate Solutions',
      description:
        locale === 'tr'
          ? 'Toplu alım ve proje bazlı lojistik talepleriniz için.'
          : 'For bulk purchase and project-based logistics requests.',
      icon: <Building2 size={36} className="text-secondary-500" aria-hidden="true" />,
      cta: locale === 'tr' ? 'Kurumsal Teklif Al' : 'Get Corporate Quote',
      href: locale === 'en' ? '/en/quote?type=corporate' : `/${locale}/teklif-al?type=corporate`,
      color: 'secondary' as const,
    },
    {
      id: 'individual',
      title: locale === 'tr' ? 'Bireysel & Özel Projeler' : 'Individual & Custom Projects',
      description:
        locale === 'tr'
          ? 'Tekil konteyner ihtiyaçlarınız ve özel tasarım projeleriniz için.'
          : 'For your single container needs and custom design projects.',
      icon: <User size={36} className="text-primary-600" aria-hidden="true" />,
      cta: locale === 'tr' ? 'Hemen İncele' : 'Explore Now',
      href: locale === 'en' ? '/en/containers' : `/${locale}/konteynerler`,
      color: 'primary' as const,
    },
  ];

  return (
    <section className="py-8 bg-gray-50 relative z-20 -mt-8 md:-mt-16 px-4">
      <div className="container mx-auto">
        <div className="grid md:grid-cols-2 gap-4 max-w-3xl mx-auto">
          {cards.map((card) => (
            <div
              key={card.id}
              className="bg-white rounded-2xl shadow-xl overflow-hidden group hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 border border-gray-100"
            >
              <div className="p-6 flex flex-col items-center text-center h-full relative">
                <div
                  className={`absolute top-0 left-0 w-full h-2 ${
                    card.color === 'secondary' ? 'bg-secondary-500' : 'bg-primary-500'
                  }`}
                />

                <div
                  className={`mb-6 p-4 rounded-full ${
                    card.color === 'secondary' ? 'bg-secondary-50' : 'bg-primary-50'
                  } group-hover:scale-110 transition-transform duration-300`}
                >
                  {card.icon}
                </div>

                <h3 className="text-xl font-poppins font-bold text-dark-900 mb-3">
                  {card.title}
                </h3>

                <p className="text-sm text-gray-600 mb-6 flex-grow">
                  {card.description}
                </p>

                <Link
                  href={card.href}
                  className={
                    card.color === 'secondary'
                      ? 'inline-flex items-center justify-center rounded-lg font-semibold px-6 py-3 text-base w-full bg-white border-2 border-secondary-500 text-secondary-500 hover:bg-secondary-500 hover:text-white transition-all duration-200'
                      : 'inline-flex items-center justify-center rounded-lg font-semibold px-6 py-3 text-base w-full border-2 border-primary-600 text-primary-600 hover:bg-primary-600 hover:text-white transition-all duration-200'
                  }
                >
                  {card.cta}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
