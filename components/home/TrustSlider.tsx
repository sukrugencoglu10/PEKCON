import { type Locale } from '@/lib/i18n';

const LOGOS = [
  { name: 'ISO 9001' },
  { name: 'ISO 14001' },
  { name: 'CSC Certified' },
  { name: 'IICL Member' },
  { name: 'Bureau Veritas' },
  { name: "Lloyd's Register" },
  { name: 'Maersk' },
  { name: 'MSC' },
  { name: 'CMA CGM' },
  { name: 'Hapag-Lloyd' },
];

function LogoItem({ name }: { name: string }) {
  return (
    <div className="flex items-center justify-center h-11 px-5 mx-2.5 flex-shrink-0 select-none rounded-full border border-gray-200/80 bg-gray-50/70">
      <span className="w-1.5 h-1.5 rounded-full bg-primary-500 mr-2.5 flex-shrink-0" aria-hidden="true" />
      <span className="text-dark-700 text-sm font-semibold tracking-wide whitespace-nowrap">
        {name}
      </span>
    </div>
  );
}

export default function TrustSlider({ locale = 'tr' }: { locale?: Locale }) {
  const items = [...LOGOS, ...LOGOS];

  return (
    <section
      aria-label={locale === 'en' ? 'Certifications and partners' : 'Sertifikalar ve iş ortakları'}
      className="relative bg-white py-5 border-b border-gray-100 overflow-hidden"
    >
      <div className="absolute left-0 top-0 bottom-0 w-20 bg-gradient-to-r from-white to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-white to-transparent z-10 pointer-events-none" />

      <div className="flex animate-scroll-left hover:[animation-play-state:paused]">
        {items.map((logo, i) => (
          <LogoItem key={`${logo.name}-${i}`} name={logo.name} />
        ))}
      </div>
    </section>
  );
}
