import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Warehouse, Anchor, MessageCircle, FileText, CreditCard, ShieldCheck } from 'lucide-react';
import type { Metadata } from 'next';
import type { Locale } from '@/lib/i18n';
import JsonLd from '@/components/seo/JsonLd';
import BreadcrumbJsonLd from '@/components/seo/BreadcrumbJsonLd';

// English-only export page. Public URL: /en/export (rewrite in next.config.ts).
export const revalidate = 3600;

const PAGE_URL = 'https://pekcon.com/en/export';
const WHATSAPP_NUMBER = '905427179357';
const WA_TEXT = 'Hello, I would like an export quote for shipping containers. Country: ... Type: ... Quantity: ... Pickup: depot / port';

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  if (locale !== 'en') return {};
  return {
    title: 'Export Shipping Containers from Türkiye | Istanbul, Izmir, Iskenderun | PEKCON',
    description:
      'New and used shipping containers for export buyers. Pickup at our depots in Istanbul, Izmir and Iskenderun (EXW/FCA) or delivered to the port (FCA). Prices in USD on request.',
    alternates: {
      canonical: PAGE_URL,
      languages: { 'en-US': PAGE_URL, 'x-default': PAGE_URL },
    },
    openGraph: {
      title: 'Export Shipping Containers from Türkiye | PEKCON',
      description: 'Pickup at our depots in Istanbul, Izmir and Iskenderun, or delivered to the port. USD quotes on request.',
      url: PAGE_URL,
      siteName: 'PEKCON Container & Logistics',
      type: 'website',
    },
  };
}

const depots = [
  { city: 'Istanbul', port: 'Ambarlı port' },
  { city: 'Izmir', port: 'Izmir port' },
  { city: 'Iskenderun', port: 'Iskenderun port' },
];

const terms = [
  {
    icon: Warehouse,
    title: 'EXW / FCA depot',
    text: 'Your carrier collects the containers from our depot in Istanbul, Izmir or Iskenderun. We hand them over ready for loading.',
  },
  {
    icon: Anchor,
    title: 'FCA port',
    text: 'We truck the containers from our depot to the port and hand them over to your forwarder. Haulage is quoted as a separate line.',
  },
];

const steps = [
  'Tell us the country, container type, condition, quantity and pickup point.',
  'We send a quote in USD by email or WhatsApp.',
  'We send a proforma invoice. Payment is made by bank transfer.',
  'We send the container numbers, CSC plate photos and condition photos.',
  'Your carrier collects at the depot, or we deliver to the port.',
];

const faqs = [
  {
    q: 'Who arranges ocean freight?',
    a: 'The buyer. We deliver at our depot or to the port in Türkiye; ocean freight, insurance and import duties are arranged by your forwarder.',
  },
  {
    q: 'Where can containers be collected?',
    a: 'From our depots in Istanbul, Izmir and Iskenderun. We can also deliver to Ambarlı, Izmir or Iskenderun port.',
  },
  {
    q: 'Can I ship my cargo inside the container I buy?',
    a: 'Yes. Many buyers load their cargo in Türkiye and ship it in the container they bought, so there is no container to return at destination.',
  },
  {
    q: 'What condition are the containers in?',
    a: 'We sell new and used units. Every container is CSC-plated. Used units are offered as cargo worthy or wind and watertight, and we send photos before payment.',
  },
  {
    q: 'How are prices given?',
    a: 'Prices depend on type, condition, quantity and pickup point, so we quote each request in USD by email or WhatsApp.',
  },
  {
    q: 'What are the payment terms?',
    a: 'Our standard terms are advance payment by bank transfer before release. Please only use the bank details on our proforma invoice, and call us if you receive a message saying they have changed.',
  },
  {
    q: 'Which documents do I receive?',
    a: 'Commercial invoice, packing list with container numbers, export customs declaration and a release note. A certificate of origin is available on request.',
  },
];

export default async function ExportPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  if (locale !== 'en') notFound();

  const waHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WA_TEXT)}`;

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-10 md:pt-14 pb-20">
      <JsonLd data={faqSchema} />
      <BreadcrumbJsonLd locale="en" slug="ihracat" />
      <div className="container mx-auto px-4 max-w-5xl">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-display font-black text-dark-900 mb-4">
            Shipping containers for export buyers
          </h1>
          <p className="text-lg text-dark-700 max-w-2xl mx-auto">
            New and used containers from our depots in Istanbul, Izmir and Iskenderun. Collect at the depot or have us
            deliver them to the port. Prices in USD on request.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              data-cta-location="export_hero"
              className="inline-flex items-center justify-center rounded-lg font-semibold px-8 py-4 text-lg bg-secondary-500 text-white hover:bg-secondary-600 shadow-sm"
            >
              <MessageCircle className="w-5 h-5 mr-2" />
              Get a quote on WhatsApp
            </a>
            <Link
              href="/en/quote"
              className="inline-flex items-center justify-center rounded-lg font-semibold px-8 py-4 text-lg border-2 border-primary-600 text-primary-600 hover:bg-primary-600 hover:text-white"
            >
              Request a quote by form
            </Link>
          </div>
        </div>

        <section className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100 mb-10">
          <h2 className="text-2xl md:text-3xl font-display font-bold text-dark-900 mb-4">Who we sell to</h2>
          <ul className="space-y-2 text-dark-700">
            <li>Importers who buy goods in Türkiye and want to ship them in their own container.</li>
            <li>Freight forwarders and logistics companies collecting containers in Türkiye.</li>
            <li>Construction, storage and trading companies abroad that need new or used containers.</li>
          </ul>
          <p className="mt-4 text-dark-700">
            Types: 20&apos; DC, 40&apos; DC, 40&apos; HC, 45&apos; HC, reefer, open top and flat rack.{' '}
            <Link href="/en/containers-for-sale" className="text-primary-600 underline">See containers for sale</Link>.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl md:text-3xl font-display font-bold text-dark-900 mb-6">Pickup and delivery</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {terms.map(({ icon: Icon, title, text }) => (
              <div key={title} className="bg-white rounded-2xl p-6 shadow border border-gray-100">
                <Icon className="w-8 h-8 text-primary-500 mb-3" />
                <h3 className="text-xl font-bold text-dark-900 mb-2">{title}</h3>
                <p className="text-dark-700">{text}</p>
              </div>
            ))}
          </div>
          <div className="overflow-x-auto bg-white rounded-2xl shadow border border-gray-100">
            <table className="w-full text-left">
              <thead className="bg-gray-50 text-dark-900">
                <tr>
                  <th className="p-4">Depot</th>
                  <th className="p-4">Port delivery (FCA port)</th>
                </tr>
              </thead>
              <tbody className="text-dark-700">
                {depots.map((d) => (
                  <tr key={d.city} className="border-t border-gray-100">
                    <td className="p-4">{d.city}</td>
                    <td className="p-4">{d.port}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-sm text-dark-600">
            Ocean freight, insurance and import duties are arranged by the buyer.
          </p>
        </section>

        <section className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100 mb-10">
          <h2 className="text-2xl md:text-3xl font-display font-bold text-dark-900 mb-4">How it works</h2>
          <ol className="list-decimal pl-5 space-y-2 text-dark-700">
            {steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            <div className="flex items-start gap-2 text-dark-700"><FileText className="w-5 h-5 text-primary-500 mt-1" />Invoice, packing list and export declaration</div>
            <div className="flex items-start gap-2 text-dark-700"><ShieldCheck className="w-5 h-5 text-primary-500 mt-1" />CSC-plated, photos before payment</div>
            <div className="flex items-start gap-2 text-dark-700"><CreditCard className="w-5 h-5 text-primary-500 mt-1" />Bank transfer to the account on our proforma</div>
          </div>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl md:text-3xl font-display font-bold text-dark-900 mb-6">Export FAQ</h2>
          <div className="space-y-3">
            {faqs.map((f) => (
              <details key={f.q} className="bg-white rounded-xl p-5 shadow border border-gray-100">
                <summary className="font-semibold text-dark-900 cursor-pointer">{f.q}</summary>
                <p className="mt-3 text-dark-700">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <div className="text-center">
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            data-cta-location="export_footer"
            className="inline-flex items-center justify-center rounded-lg font-semibold px-8 py-4 text-lg bg-secondary-500 text-white hover:bg-secondary-600 shadow-sm"
          >
            <MessageCircle className="w-5 h-5 mr-2" />
            Get a USD quote on WhatsApp
          </a>
          <p className="mt-3 text-dark-600">
            Or email <a href="mailto:info@pekcon.com" className="text-primary-600 underline">info@pekcon.com</a>
          </p>
        </div>
      </div>
    </div>
  );
}
