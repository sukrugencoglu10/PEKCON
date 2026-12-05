'use client';

import { memo, useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { getTranslations, type Locale } from '@/lib/i18n';
import { trackCTAClick } from '@/lib/gtm';
import { recordExperimentExposure } from '@/lib/ab-tracking';
import { getKeywordConfig } from '@/lib/keyword-config';
import type { HeroCtaVariant } from '@/flags';
import QuoteForm from '@/components/forms/QuoteForm';
import ContainerComparison from './ContainerComparison';
import { getCategoryFromType, type ContainerType } from './KonteynerScene';
import ContainerPhotoShowcase, { useContainerAutoplay } from './ContainerPhotoShowcase';
import { ChevronRight, ChevronDown, Ship } from 'lucide-react';

const MemoQuoteForm = memo(QuoteForm);

export default function HeroSection({
  locale = 'tr',
  keyword,
  heroVariant = 'control',
}: {
  locale?: Locale;
  keyword?: string;
  heroVariant?: HeroCtaVariant;
}) {
  const t = getTranslations(locale);
  const kwConfig = getKeywordConfig(locale, keyword || null);
  const salesHref = locale === 'en' ? '/en/containers-for-sale' : `/${locale}/satilik-konteyner`;
  const isDesktopRef = useRef<boolean | null>(null);
  const isFastPrice = heroVariant === 'fast-price';
  const quoteCtaLabel = isFastPrice
    ? (locale === 'en' ? 'Get Price in 2 Min' : '2 Dakikada Fiyat Al')
    : t.nav.quote;

  const [animState, setAnimState] = useState<'idle' | 'transforming' | 'swimming'>('idle');
  const { selected: selectedContainer, pick: pickContainer } = useContainerAutoplay('40hc');
  const containerCategory = getCategoryFromType(selectedContainer);

  const handleContainerTypeChange = useCallback(
    (type: ContainerType | null | undefined) => {
      if (type) pickContainer(type);
    },
    [pickContainer]
  );

  useEffect(() => {
    isDesktopRef.current = window.matchMedia('(min-width: 768px) and (pointer: fine)').matches;
    recordExperimentExposure('hero-cta-test', heroVariant);
  }, [heroVariant]);

  const handleQuoteClick = (e: React.MouseEvent) => {
    if (animState !== 'idle') return;

    e.preventDefault();

    if (isDesktopRef.current) {
      document.getElementById('quote-form')?.scrollIntoView({ behavior: 'smooth' });
      trackCTAClick('hero_quote_scroll', 'hero');
      return;
    }

    setAnimState('transforming');

    setTimeout(() => {
      setAnimState('swimming');

      setTimeout(() => {
        document.getElementById('quote-form')?.scrollIntoView({ behavior: 'smooth' });
        trackCTAClick('hero_quote_ship_swim', 'hero');

        setTimeout(() => setAnimState('idle'), 1500);
      }, 1000);
    }, 600);
  };

  return (
    <section className="relative min-h-fit lg:min-h-screen flex items-start justify-center overflow-hidden py-10 md:py-16 lg:pt-28 lg:pb-8">
      <div className="absolute inset-0">
        <Image
          src="/hero-bg.webp"
          alt={locale === 'en'
            ? 'Shipping containers for sale - 20ft, 40ft and 40HC SOC containers from PEKCON Türkiye'
            : 'Satılık 20ft, 40ft ve 40HC sıfır ve ikinci el yük konteynerleri - PEKCON İstanbul stoku'}
          fill
          className="object-cover"
          priority
          fetchPriority="high"
          quality={60}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 1200px, 1920px"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-primary-900/90 via-secondary-900/80 to-dark-900/90 z-0" />

        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none hidden md:block motion-reduce:hidden">
          <div className="absolute top-1/4 left-1/4 w-64 h-32 bg-primary-500/10 rounded-lg blur-xl rotate-12 animate-float" />
          <div className="absolute top-1/3 right-1/4 w-48 h-48 bg-accent-500/15 rounded-lg blur-lg -rotate-12 animate-float [animation-delay:2s] [animation-duration:8s]" />
          <div className="absolute bottom-1/4 left-1/3 w-56 h-24 bg-primary-500/20 rounded-lg blur-sm rotate-6 animate-float [animation-delay:4s] [animation-duration:10s]" />
        </div>
      </div>

      <div className="relative z-10 container mx-auto px-4">
        <div className="max-w-[1400px] mx-auto flex flex-col lg:grid lg:grid-cols-3 items-center lg:items-start gap-8 lg:gap-5 xl:gap-8 -mt-4 lg:mt-0">
          {/* ─── COL 1: Text + Buttons ─── */}
          <div className="text-center lg:text-left lg:self-center order-1 lg:order-1">
            {isFastPrice && (
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/20 border border-emerald-400/40 px-3.5 py-1.5 text-xs font-semibold text-emerald-100 mb-3 backdrop-blur-sm">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
                <span>
                  {locale === 'en'
                    ? 'Live Price in 2 Min • 2–5 Day Delivery from Stock'
                    : '2 Dakikada Güncel Fiyat • Hazır Stoktan 2–5 Günde Teslim'}
                </span>
              </div>
            )}

            <h1 className="text-3xl md:text-4xl lg:text-4xl xl:text-5xl font-display font-black text-white mb-4 leading-[1.1] flex flex-col drop-shadow-lg">
              <span dangerouslySetInnerHTML={{ __html: kwConfig?.heroTitle1 || t.hero.title1 }} />
              <span
                className="bg-gradient-to-r from-primary-400 via-primary-200 to-accent-400 bg-clip-text text-transparent"
                dangerouslySetInnerHTML={{ __html: kwConfig?.heroTitle2 || t.hero.title2 }}
              />
              <span
                dangerouslySetInnerHTML={{ __html: kwConfig?.heroTitle3 || t.hero.title3 }}
              />
            </h1>

            <h2
              className="text-sm md:text-base lg:text-sm xl:text-base text-gray-200 mb-2 font-semibold drop-shadow-md"
              dangerouslySetInnerHTML={{ __html: t.hero.heroH2 }}
            />

            {/* Mobil hızlı CTA (yalnızca fast-price varyantı) */}
            {isFastPrice && (
              <div className="mt-4 sm:hidden">
                <a
                  href="#quote-form"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById('quote-form')?.scrollIntoView({ behavior: 'smooth' });
                    trackCTAClick('hero_mobile_fast_price', 'hero');
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 w-full bg-emerald-600 hover:bg-emerald-500 text-white shadow-xl text-sm font-bold transition-colors"
                >
                  <span>{quoteCtaLabel}</span>
                  <ChevronDown size={18} aria-hidden="true" />
                </a>
              </div>
            )}

            {/* Butonlar: sadece tablet (sm) ve desktop'ta görünür */}
            <div className="hidden sm:flex flex-row items-center lg:justify-start gap-3">
              <Link
                href={salesHref}
                className="inline-flex items-center justify-center rounded-lg px-8 py-4 w-full sm:w-auto sm:min-w-[180px] bg-red-600 border border-red-600 text-white hover:bg-red-700 transition-all duration-300 shadow-xl hover:shadow-red-600/30 text-sm font-bold"
              >
                {t.hero.cta3}
              </Link>

              <div className="w-full sm:w-auto relative">
                {animState === 'idle' && (
                  <a
                    href="#quote-form"
                    onClick={handleQuoteClick}
                    className={`inline-flex items-center justify-center rounded-lg transition-all duration-300 px-8 py-4 w-full sm:min-w-[180px] text-white shadow-2xl text-sm font-bold group relative overflow-hidden ${
                      isFastPrice
                        ? 'bg-emerald-600 hover:bg-emerald-500 hover:shadow-emerald-500/40'
                        : 'bg-primary-600 hover:bg-primary-500 hover:shadow-primary-500/50'
                    }`}
                  >
                    <div className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/20 to-transparent z-10 pointer-events-none animate-cta-sweep" />
                    <span className="relative z-20 flex items-center">
                      {quoteCtaLabel}
                      <span className="ml-2 inline-flex animate-nudge-x">
                        <ChevronRight size={20} className="group-hover:scale-110 transition-transform" aria-hidden="true" />
                      </span>
                    </span>
                  </a>
                )}
                {animState === 'transforming' && (
                  <div className="flex items-center justify-center py-4 animate-scale-in">
                    <div className="relative">
                      <Ship size={48} className="text-white fill-primary-400 drop-shadow-2xl" aria-hidden="true" />
                    </div>
                  </div>
                )}
                {animState === 'swimming' && (
                  <div className="flex items-center justify-center py-4 text-primary-400 transition-transform duration-1000 translate-x-24 opacity-50">
                    <Ship size={48} className="text-white fill-primary-400 drop-shadow-2xl" aria-hidden="true" />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ─── COL 2: Quote Form ─── */}
          <div className="w-full order-4 lg:order-2 lg:self-end" id="quote-form">
            <div className="relative group">
              <div className="absolute -inset-2 bg-gradient-to-r from-primary-600 to-accent-600 rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-1000" />
              <div className="relative bg-white rounded-2xl shadow-2xl p-0 overflow-hidden">
                <MemoQuoteForm
                  locale={locale}
                  onContainerTypeChange={handleContainerTypeChange}
                />
              </div>
            </div>
          </div>

          {/* ─── COL 3: Gerçek konteyner fotoğrafları + Karşılaştırma ─── */}
          <div className="w-full order-2 lg:order-3 lg:self-end">
            <ContainerPhotoShowcase containerType={selectedContainer} locale={locale} />
            <ContainerComparison
              locale={locale}
              selected={selectedContainer}
              containerCategory={containerCategory}
              onSelect={pickContainer}
              variant="dark"
            />
          </div>

          {/* ─── MOBİL ONLY: Butonlar ─── */}
          <div className="sm:hidden order-3 w-full flex flex-col items-center gap-3">
            <Link
              href={salesHref}
              className="inline-flex items-center justify-center rounded-lg px-8 py-4 w-full bg-red-600 border border-red-600 text-white hover:bg-red-700 transition-all duration-300 shadow-xl hover:shadow-red-600/30 text-sm font-bold"
            >
              {t.hero.cta3}
            </Link>

            <div className="w-full relative">
              {animState === 'idle' && (
                <a
                  href="#quote-form"
                  onClick={handleQuoteClick}
                  className="inline-flex items-center justify-center rounded-lg transition-all duration-300 px-8 py-4 w-full bg-primary-600 hover:bg-primary-500 text-white shadow-2xl hover:shadow-primary-500/50 text-sm font-bold group relative overflow-hidden"
                >
                  <div className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/20 to-transparent z-10 pointer-events-none animate-cta-sweep" />
                  <span className="relative z-20 flex items-center justify-center">
                    {t.nav.quote}
                    <span className="ml-2 inline-flex animate-nudge-y">
                      <ChevronDown size={20} className="group-hover:scale-110 transition-transform" aria-hidden="true" />
                    </span>
                  </span>
                </a>
              )}
              {animState === 'transforming' && (
                <div className="flex items-center justify-center py-4 animate-scale-in">
                  <Ship size={48} className="text-white fill-primary-400 drop-shadow-2xl" aria-hidden="true" />
                </div>
              )}
              {animState === 'swimming' && (
                <div className="flex items-center justify-center py-4 text-primary-400 transition-transform duration-1000 translate-y-12 opacity-50">
                  <Ship size={48} className="text-white fill-primary-400 drop-shadow-2xl rotate-90" aria-hidden="true" />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
