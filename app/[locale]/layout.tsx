import type { Metadata, Viewport } from 'next';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import WhatsAppButton from '@/components/widgets/WhatsAppButton';
import StickyQuoteBar from '@/components/home/StickyQuoteBar';
import DeferredWidgets from '@/components/layout/DeferredWidgets';
import { VercelToolbar } from '@vercel/toolbar/next';
import { Anton, Inter, Poppins, Satisfy } from 'next/font/google';
import type { Locale } from '@/lib/i18n';
import { CONSENT_DEFAULT_SCRIPT } from '@/lib/consent';

export const viewport: Viewport = {
  themeColor: '#0069b4',
};

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

// Büyük başlık fontu (font-display): h1/h2 ve bölüm başlıkları. Tek kalınlık (400).
const anton = Anton({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

// Küçük başlıklar, kart başlıkları, hero alt metni ve rozetler (font-poppins)
const poppins = Poppins({
  weight: ['500', '700'],
  subsets: ['latin'],
  variable: '--font-poppins',
  display: 'swap',
});

const satisfy = Satisfy({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-satisfy',
  display: 'swap',
  preload: false,
});

export const metadata: Metadata = {
  title: {
    default: 'PEKCON Container & Logistics',
    template: '%s',
  },
  description: 'Küresel lojistikte güvenilir çözüm ortağınız. Konteyner satış ve taşımacılık hizmetleri.',
  metadataBase: new URL('https://pekcon.com'),
  icons: {
    icon: '/favicon.png',
  },
  openGraph: {
    type: 'website',
    siteName: 'PEKCON Container & Logistics',
    images: [
      {
        url: '/x2.webp',
        width: 1200,
        height: 630,
        alt: 'PEKCON Container & Logistics',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@pekcon',
    images: ['/x2.webp'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export async function generateStaticParams() {
  return [{ locale: 'tr' }, { locale: 'en' }];
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  return (
    <html lang={locale} className={`${inter.variable} ${anton.variable} ${poppins.variable} ${satisfy.variable}`}>
      <head>
        {/* Consent Mode v2 varsayılanı: GTM ve diğer tüm etiketlerden önce çalışmalı */}
        <script dangerouslySetInnerHTML={{ __html: CONSENT_DEFAULT_SCRIPT }} />
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
        <link rel="dns-prefetch" href="https://www.clarity.ms" />
      </head>
      <body className="font-sans antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-lg focus:bg-primary-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
        >
          {locale === 'en' ? 'Skip to main content' : 'Ana içeriğe atla'}
        </a>
        <Header locale={locale} />
        <main id="main-content">{children}</main>
        <Footer locale={locale} />
        <StickyQuoteBar locale={locale} />
        <WhatsAppButton />
        <DeferredWidgets locale={locale as Locale} />
        {process.env.NODE_ENV === 'development' && <VercelToolbar />}
      </body>
    </html>
  );
}
