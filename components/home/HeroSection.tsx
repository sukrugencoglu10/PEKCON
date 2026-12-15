'use client';

import { memo, useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { getTranslations, type Locale } from '@/lib/i18n';
import { trackCTAClick } from '@/lib/gtm';
import { getKeywordConfig } from '@/lib/keyword-config';
import QuoteForm from '@/components/forms/QuoteForm';
import ContainerComparison from './ContainerComparison';
import { getCategoryFromType, type ContainerType } from './KonteynerScene';
import ContainerPhotoShowcase, { useContainerAutoplay } from './ContainerPhotoShowcase';
import { ChevronRight, ChevronDown, ShieldCheck, Truck, Globe2 } from 'lucide-react';

const MemoQuoteForm = memo(QuoteForm);

export default function HeroSection({ locale = 'tr', keyword }: { locale?: Locale; keyword?: string }) {
  const t = getTranslations(locale);
  const kwConfig = getKeywordConfig(locale, keyword || null);
  const salesHref = locale === 'en' ? '/en/containers-for-sale' : `/${locale}/satilik-konteyner`;

  const { selected: selectedContainer, pick: pickContainer } = useContainerAutoplay('40hc');
  const containerCategory = getCategoryFromType(selectedContainer);
  const [formSpotlight, setFormSpotlight] = useState(false);
  const spotlightTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (spotlightTimerRef.current) clearTimeout(spotlightTimerRef.current);
    };
  }, []);

  const handleContainerTypeChange = useCallback(
    (type: ContainerType | null | undefined) => {
      if (type) pickContainer(type);
    },
    [pickContainer]
  );

  const handleQuoteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    const isDesktop =
      typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches;

    setFormSpotlight(true);
    if (spotlightTimerRef.current) clearTimeout(spotlightTimerRef.current);
    spotlightTimerRef.current = setTimeout(() => setFormSpotlight(false), isDesktop ? 1200 : 1600);

    if (isDesktop) {
      const firstInput = document.querySelector<HTMLInputElement>(
        '#quote-form input[name="fullName"]'
      );
      firstInput?.focus({ preventScroll: true });
      trackCTAClick('hero_quote_desktop_spotlight', 'hero');
      return;
    }

    document.getElementById('quote-form')?.scrollIntoView({ behavior: 'smooth' });
    trackCTAClick('hero_quote_scroll', 'hero');
  };

  return (
    <section className="relative min-h-fit lg:min-h-[calc(100vh-124px)] flex items-center justify-center overflow-hidden py-8 md:py-12 lg:py-10">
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
        <div className="max-w-[1440px] mx-auto flex flex-col lg:grid lg:grid-cols-12 items-center gap-7 lg:gap-5 xl:gap-7">
          {/* ─── COL 1: Value Proposition + Trust Badges + CTAs ─── */}
          <div className="lg:col-span-4 text-center lg:text-left order-1">
            <h1 className="text-2xl sm:text-3xl lg:text-[24px] xl:text-[30px] 2xl:text-[34px] font-display font-black tracking-tight text-white mb-3.5 leading-[1.12] flex flex-col drop-shadow-lg">
              <span
                className="lg:whitespace-nowrap"
                dangerouslySetInnerHTML={{ __html: kwConfig?.heroTitle1 || t.hero.title1 }}
              />
              <span
                className="bg-gradient-to-r from-primary-400 via-primary-200 to-accent-400 bg-clip-text text-transparent"
                dangerouslySetInnerHTML={{ __html: kwConfig?.heroTitle2 || t.hero.title2 }}
              />
              <span
                dangerouslySetInnerHTML={{ __html: kwConfig?.heroTitle3 || t.hero.title3 }}
              />
            </h1>

            <h2
              className="text-sm xl:text-[15px] text-gray-200 mb-4 font-display font-medium leading-relaxed drop-shadow-md"
              dangerouslySetInnerHTML={{ __html: t.hero.heroH2 }}
            />

            {/* Güven Rozetleri */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-3.5 gap-y-1.5 text-xs text-white/90 font-display font-medium mb-5">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck size={14} className="text-primary-300 flex-shrink-0" aria-hidden="true" />
                CSC / Cargo Worthy
              </span>
              <span className="inline-flex items-center gap-1">
                <Truck size={14} className="text-primary-300 flex-shrink-0" aria-hidden="true" />
                {locale === 'en' ? '2–5 Days Delivery' : '2–5 Günde Teslimat'}
              </span>
              <span className="inline-flex items-center gap-1">
                <Globe2 size={14} className="text-primary-300 flex-shrink-0" aria-hidden="true" />
                {locale === 'en' ? '100+ Countries' : '100+ Ülke'}
              </span>
            </div>

            {/* Butonlar: tablet ve masaüstü */}
            <div className="hidden sm:flex flex-row items-center justify-center lg:justify-start gap-2.5">
              <Link
                href={salesHref}
                className="inline-flex items-center justify-center rounded-xl px-5 py-3 bg-secondary-500 border border-secondary-500 text-white hover:bg-secondary-600 transition-all duration-200 shadow-lg hover:shadow-secondary-500/30 text-sm font-bold whitespace-nowrap"
              >
                {t.hero.cta3}
              </Link>

              <a
                href="#quote-form"
                onClick={handleQuoteClick}
                className={`inline-flex items-center justify-center rounded-xl transition-all duration-300 px-5 py-3 bg-primary-600 hover:bg-primary-500 text-white shadow-lg hover:shadow-primary-500/40 text-sm font-bold group relative overflow-hidden whitespace-nowrap ${
                  formSpotlight
                    ? 'lg:scale-95 lg:ring-4 lg:ring-primary-300/70 lg:shadow-[0_0_28px_rgba(51,150,207,0.75)]'
                    : ''
                }`}
              >
                <div className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/20 to-transparent z-10 pointer-events-none animate-cta-sweep" />
                <span className="relative z-20 flex items-center">
                  {t.nav.quote}
                  <span
                    className={`ml-1 inline-flex transition-transform duration-300 ${
                      formSpotlight ? 'lg:translate-x-2' : 'animate-nudge-x'
                    }`}
                  >
                    <ChevronRight size={16} className="group-hover:scale-110 transition-transform" aria-hidden="true" />
                  </span>
                </span>
              </a>
            </div>
          </div>

          {/* ─── COL 2: Compact Quote Form ─── */}
          <div className="w-full lg:col-span-4 order-4 lg:order-2" id="quote-form">
            <div
              className={`relative group transition-transform duration-500 ease-out ${
                formSpotlight ? 'scale-[1.02] lg:scale-[1.03]' : ''
              }`}
            >
              <div
                className={`absolute rounded-2xl blur transition-all duration-500 ${
                  formSpotlight
                    ? '-inset-3 bg-gradient-to-r from-primary-400 via-white/70 to-secondary-500 opacity-85'
                    : '-inset-1.5 bg-gradient-to-r from-primary-600 to-accent-600 opacity-20 group-hover:opacity-40'
                }`}
              />
              <div
                className={`relative bg-white rounded-2xl shadow-2xl p-0 overflow-hidden transition-all duration-500 ${
                  formSpotlight ? 'ring-4 ring-primary-400' : ''
                }`}
              >
                <MemoQuoteForm
                  locale={locale}
                  compact
                  onContainerTypeChange={handleContainerTypeChange}
                />
              </div>
            </div>
          </div>

          {/* ─── COL 3: Container Photo Showcase + Comparison ─── */}
          <div className="w-full lg:col-span-4 order-2 lg:order-3">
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
              className="inline-flex items-center justify-center rounded-xl px-8 py-3.5 w-full bg-secondary-500 border border-secondary-500 text-white hover:bg-secondary-600 transition-all duration-200 shadow-lg text-sm font-bold"
            >
              {t.hero.cta3}
            </Link>

            <a
              href="#quote-form"
              onClick={handleQuoteClick}
              className={`inline-flex items-center justify-center rounded-xl transition-all duration-300 px-8 py-3.5 w-full bg-primary-600 hover:bg-primary-500 text-white shadow-lg text-sm font-bold group relative overflow-hidden ${
                formSpotlight
                  ? 'scale-95 ring-4 ring-primary-300/70 shadow-[0_0_24px_rgba(51,150,207,0.7)]'
                  : ''
              }`}
            >
              <div className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/20 to-transparent z-10 pointer-events-none animate-cta-sweep" />
              <span className="relative z-20 flex items-center justify-center">
                {t.nav.quote}
                <span
                  className={`ml-2 inline-flex transition-transform duration-300 ${
                    formSpotlight ? 'translate-y-1.5' : 'animate-nudge-y'
                  }`}
                >
                  <ChevronDown size={18} aria-hidden="true" />
                </span>
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
