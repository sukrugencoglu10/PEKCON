"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, Phone, Mail, ChevronDown, Calculator, Layers, FileText, Ruler, Globe } from "lucide-react";
import { cn } from "@/lib/utils";
import { getTranslations, type Locale } from "@/lib/i18n";
import { trackLanguageSwitch } from "@/lib/gtm";
import { TRFlag, UKFlag } from "@/components/ui/Flag";

interface DropdownItem {
  href: string;
  label: string;
  icon?: React.ReactNode;
}

interface NavLink {
  href: string;
  label: string;
  dropdown?: DropdownItem[];
}

const ROUTE_PAIRS: [string, string][] = [
  ['/tr/satilik-konteyner', '/en/containers-for-sale'],
  ['/tr/konteynerler', '/en/containers'],
  ['/tr/hizmetlerimiz', '/en/services'],
  ['/tr/maliyet-hesaplayici', '/en/cost-calculator'],
  ['/tr/hakkimizda', '/en/about'],
  ['/tr/iletisim', '/en/contact'],
  ['/tr/teklif-al', '/en/quote'],
  ['/tr/kvkk-aydinlatma-metni', '/en/privacy-notice'],
  ['/tr/cerez-politikasi', '/en/cookie-policy'],
];

function getLocalizedHref(pathname: string, targetLocale: 'tr' | 'en'): string {
  const clean = pathname.replace(/\/$/, '') || '/';
  for (const [trPath, enPath] of ROUTE_PAIRS) {
    if (targetLocale === 'en' && (clean === trPath || clean.startsWith(`${trPath}/`))) {
      return enPath;
    }
    if (targetLocale === 'tr' && (clean === enPath || clean.startsWith(`${enPath}/`))) {
      return trPath;
    }
  }
  return `/${targetLocale}`;
}

export default function Header({ locale = "tr" }: { locale?: string }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileDropdownOpen, setMobileDropdownOpen] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const managerLabelRef = useRef<HTMLDivElement>(null);
  const [managerLabelLeft, setManagerLabelLeft] = useState(true);
  const pathname = usePathname();
  const router = useRouter();
  const t = getTranslations(locale as Locale);

  const isActive = (href: string) => {
    if (href === `/${locale}`) {
      return pathname === `/${locale}` || pathname === `/${locale}/`;
    }
    return pathname.startsWith(href);
  };

  const isNavActive = (link: NavLink) =>
    isActive(link.href) || (link.dropdown?.some((item) => isActive(item.href)) ?? false);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
        setIsMobileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // Logo hover ismi: logonun solunda isme yetecek boşluk varsa solda göster, yoksa gizle
  useEffect(() => {
    const update = () => {
      const logo = logoRef.current;
      const label = managerLabelRef.current;
      if (!logo || !label) return;
      setManagerLabelLeft(logo.getBoundingClientRect().left >= label.offsetWidth + 16);
    };
    update();
    document.fonts?.ready.then(update); // imza fontu yüklenince genişlik değişebilir
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [locale]);

  const servicesDropdown: DropdownItem[] = locale === 'en' ? [
    {
      href: `/en/services`,
      label: t.nav.services || 'Our Services',
      icon: <Layers size={16} aria-hidden="true" />,
    },
    {
      href: `/en/containers`,
      label: 'Container Dimensions',
      icon: <Ruler size={16} aria-hidden="true" />,
    },
    {
      href: `/en/cost-calculator`,
      label: t.calculator?.title || 'Cost Calculator',
      icon: <Calculator size={16} aria-hidden="true" />,
    },
    {
      href: `/en/export`,
      label: 'Export',
      icon: <Globe size={16} aria-hidden="true" />,
    },
  ] : [
    {
      href: `/${locale}/hizmetlerimiz`,
      label: t.nav.services || 'Hizmetlerimiz',
      icon: <Layers size={16} aria-hidden="true" />,
    },
    {
      href: `/${locale}/konteynerler`,
      label: 'Konteyner Ölçüleri',
      icon: <Ruler size={16} aria-hidden="true" />,
    },
    {
      href: `/${locale}/maliyet-hesaplayici`,
      label: t.calculator?.title || 'Yurt İçi Konteyner Taşıma Maliyet Hesaplayıcı',
      icon: <Calculator size={16} aria-hidden="true" />,
    },
  ];

  const quoteHref = locale === 'en' ? '/en/quote' : `/${locale}/teklif-al`;
  const trHref = getLocalizedHref(pathname, 'tr');
  const enHref = getLocalizedHref(pathname, 'en');

  const navLinks: NavLink[] = locale === 'en' ? [
    { href: `/en`, label: t.nav.home },
    { href: `/en/containers-for-sale`, label: 'For Sale' },
    { href: `/en/export`, label: 'Export' },
    { href: `/en/services`, label: t.nav.services, dropdown: servicesDropdown },
    { href: `/en/about`, label: t.nav.about },
    { href: `/en/contact`, label: t.nav.contact },
  ] : [
    { href: `/${locale}`, label: t.nav.home },
    { href: `/${locale}/satilik-konteyner`, label: 'Satılık Konteyner' },
    { href: `/${locale}/hizmetlerimiz`, label: t.nav.services, dropdown: servicesDropdown },
    { href: `/${locale}/hakkimizda`, label: t.nav.about },
    { href: `/${locale}/iletisim`, label: t.nav.contact },
  ];

  return (
    <header className="sticky top-0 left-0 right-0 z-50 transition-all duration-300 bg-white">
      {/* Top Bar */}
      <div className="bg-secondary-500 text-white py-2">
        <div className="container mx-auto px-4 lg:px-6 xl:px-12 2xl:px-20">
          <div className="flex flex-wrap justify-center md:justify-end items-center gap-x-4 gap-y-1 md:space-x-4 text-[12px] sm:text-[13px] md:text-sm font-medium">
            <a
              href="tel:+902122979758"
              className="flex items-center space-x-2 hover:text-primary-200 transition-colors"
            >
              <Phone size={16} className="w-3.5 h-3.5 md:w-4 md:h-4" aria-hidden="true" />
              <span>+90 (212) 297 97 58</span>
            </a>
            <a
              href="mailto:info@pekcon.com"
              className="flex items-center space-x-2 hover:text-primary-200 transition-colors"
            >
              <Mail size={16} className="w-3.5 h-3.5 md:w-4 md:h-4" aria-hidden="true" />
              <span>info@pekcon.com</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="bg-white border-b-2 border-gray-300 shadow-md py-3.5 md:py-3.5">
        <div className="container mx-auto px-4 lg:px-6 xl:px-12 2xl:px-20">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <Link
              href={`/${locale}`}
              className="flex shrink-0 items-center p-0 m-0 overflow-visible group"
            >
              <div ref={logoRef} className="relative origin-left flex items-center md:animate-flag-wave">
                <Image
                  src="/SVGpekcon_x.svg"
                  alt="PEKCON Container & Logistics"
                  width={207}
                  height={69}
                  className="h-[53px] md:h-[58px] w-auto select-none"
                  draggable={false}
                  onDoubleClick={(e) => { e.preventDefault(); e.stopPropagation(); router.push('/admin'); }}
                />
                {/* Hover'da isim logonun solunda belirir (logoya binmeden); solda yer yoksa gösterilmez */}
                <div
                  ref={managerLabelRef}
                  className={cn(
                    "absolute top-1/2 -translate-y-1/2 right-[105%] translate-x-[10px] opacity-0 transition-all duration-500 transform pointer-events-none w-max",
                    // Sadece gerçek fareli cihazlarda göster (tablette dokununca takılı kalmasın);
                    // logonun solunda yer yoksa hiç gösterme ki menünün üstüne binmesin
                    managerLabelLeft
                      ? "[@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100 [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0"
                      : "invisible",
                  )}
                  aria-hidden="true"
                >
                  <div className="flex flex-col items-end text-right leading-[1.1]">
                    {t.manager.split("\n").map((line, idx, arr) => (
                      <span
                        key={idx}
                        className={cn(
                          "block whitespace-nowrap",
                          idx === 0 && arr.length > 1
                            ? "text-[9px] uppercase tracking-wider font-sans font-bold text-gray-600"
                            : "font-signature text-base text-secondary-600",
                        )}
                      >
                        {line}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-1 xl:gap-3 2xl:gap-5" aria-label={locale === 'en' ? 'Main navigation' : 'Ana menü'} ref={dropdownRef}>
              {navLinks.map((link) => (
                <div key={link.href} className="relative">
                  {link.dropdown ? (
                    <div
                      onMouseEnter={() => setOpenDropdown(link.href)}
                      onMouseLeave={() => setOpenDropdown(null)}
                      onFocus={() => setOpenDropdown(link.href)}
                      onBlur={(e) => {
                        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                          setOpenDropdown(null);
                        }
                      }}
                    >
                      <div className="inline-flex items-center">
                        <Link
                          href={link.href}
                          aria-haspopup="menu"
                          aria-expanded={openDropdown === link.href}
                          className={cn(
                            "inline-flex items-center gap-1 px-2 xl:px-3 py-2 text-[13px] xl:text-sm 2xl:text-[15px] rounded-lg font-medium transition-colors duration-200 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500",
                            isNavActive(link)
                              ? "text-secondary-600 underline decoration-2 underline-offset-[6px] decoration-secondary-500"
                              : "text-dark-800 hover:bg-secondary-50 hover:text-secondary-600"
                          )}
                        >
                          <span>{link.label}</span>
                          <ChevronDown
                            size={15}
                            aria-hidden="true"
                            className={cn(
                              "transition-transform duration-200",
                              openDropdown === link.href ? "rotate-180" : ""
                            )}
                          />
                        </Link>
                      </div>

                      {openDropdown === link.href && (
                        <div
                          role="menu"
                          className="absolute top-full left-0 pt-1 min-w-[280px] z-50 animate-fade-in"
                        >
                          <div className="bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden">
                            {link.dropdown.map((item) => (
                              <Link
                                key={item.href}
                                href={item.href}
                                role="menuitem"
                                onClick={() => setOpenDropdown(null)}
                                className={cn(
                                  "flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:bg-secondary-50",
                                  isActive(item.href)
                                    ? "bg-secondary-50 text-secondary-600"
                                    : "text-gray-700 hover:bg-secondary-50 hover:text-secondary-600"
                                )}
                              >
                                {item.icon && (
                                  <span className="flex-shrink-0 text-secondary-500">{item.icon}</span>
                                )}
                                {item.label}
                              </Link>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <Link
                      href={link.href}
                      className={cn(
                        "inline-flex items-center px-2 xl:px-3 py-2 text-[13px] xl:text-sm 2xl:text-[15px] rounded-lg font-medium transition-colors duration-200 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500",
                        isActive(link.href)
                          ? "text-secondary-600 underline decoration-2 underline-offset-[6px] decoration-secondary-500"
                          : "text-dark-800 hover:bg-secondary-50 hover:text-secondary-600"
                      )}
                    >
                      {link.label}
                    </Link>
                  )}
                </div>
              ))}
            </nav>

            {/* CTA & Language Switcher */}
            <div className="hidden lg:flex items-center gap-4">
              <Link
                href={quoteHref}
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary-500 hover:bg-primary-600 text-white text-sm font-semibold px-4 py-2 shadow-sm hover:shadow-md transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2"
              >
                <FileText size={15} aria-hidden="true" />
                <span>{t.nav.quote}</span>
              </Link>
              <div className="flex items-center space-x-2">
                <Link
                  href={trHref}
                  aria-label="Türkçe"
                  onClick={() => trackLanguageSwitch(locale, 'tr')}
                  className={cn(
                    "inline-flex p-0 text-sm font-medium rounded transition-all",
                    locale === "tr"
                      ? "border-2 border-red-600 shadow-md scale-110"
                      : "border-2 border-transparent opacity-70 hover:opacity-100 hover:scale-105",
                  )}
                >
                  <TRFlag className="w-[30px] h-[20px]" />
                </Link>
                <Link
                  href={enHref}
                  aria-label="English"
                  onClick={() => trackLanguageSwitch(locale, 'en')}
                  className={cn(
                    "inline-flex p-0 text-sm font-medium rounded transition-all",
                    locale === "en"
                      ? "border-2 border-blue-600 shadow-md scale-110"
                      : "border-2 border-transparent opacity-70 hover:opacity-100 hover:scale-105",
                  )}
                >
                  <UKFlag className="w-[30px] h-[20px]" />
                </Link>
              </div>
            </div>

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 text-secondary-500 hover:text-secondary-600"
              aria-label={isMobileMenuOpen ? "Menüyü kapat" : "Menüyü aç"}
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? <X size={28} aria-hidden="true" /> : <Menu size={28} aria-hidden="true" />}
            </button>
          </div>

          {/* Mobile Menu */}
          {isMobileMenuOpen && (
            <div className="lg:hidden mt-4 pb-4">
              <nav className="flex flex-col space-y-1.5" aria-label={locale === 'en' ? 'Mobile navigation' : 'Mobil menü'}>
                {navLinks.map((link) => (
                  <div key={link.href}>
                    {link.dropdown ? (
                      <>
                        <div className="flex items-center gap-1">
                          <Link
                            href={link.href}
                            className={cn(
                              "block flex-1 px-4 py-2.5 rounded-md font-medium transition-all",
                              isNavActive(link)
                                ? "bg-secondary-500 text-white"
                                : "text-secondary-500 hover:bg-secondary-500 hover:text-white"
                            )}
                            onClick={() => setIsMobileMenuOpen(false)}
                          >
                            {link.label}
                          </Link>
                          <button
                            type="button"
                            onClick={() =>
                              setMobileDropdownOpen(
                                mobileDropdownOpen === link.href ? null : link.href
                              )
                            }
                            className="p-2 text-secondary-500"
                            aria-label="Alt menüyü aç"
                            aria-expanded={mobileDropdownOpen === link.href}
                          >
                            <ChevronDown
                              size={18}
                              aria-hidden="true"
                              className={cn(
                                "transition-transform duration-200",
                                mobileDropdownOpen === link.href ? "rotate-180" : ""
                              )}
                            />
                          </button>
                        </div>
                        {mobileDropdownOpen === link.href && (
                          <div className="overflow-hidden">
                            {link.dropdown.map((item) => (
                              <Link
                                key={item.href}
                                href={item.href}
                                className="flex items-center gap-2 pl-8 pr-4 py-2 text-sm text-gray-700 hover:text-secondary-500 transition-colors"
                                onClick={() => setIsMobileMenuOpen(false)}
                              >
                                {item.icon && <span className="text-secondary-500">{item.icon}</span>}
                                {item.label}
                              </Link>
                            ))}
                          </div>
                        )}
                      </>
                    ) : (
                      <Link
                        href={link.href}
                        className={cn(
                          "block w-full px-4 py-2.5 rounded-md font-medium transition-all",
                          isActive(link.href)
                            ? "bg-secondary-500 text-white"
                            : "text-secondary-500 hover:bg-secondary-500 hover:text-white"
                        )}
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        {link.label}
                      </Link>
                    )}
                  </div>
                ))}
                <div className="pt-3 mt-2 border-t border-gray-100">
                  <Link
                    href={quoteHref}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center justify-center gap-2 w-full rounded-lg bg-primary-500 hover:bg-primary-600 text-white font-semibold py-3 px-4 shadow-sm transition-colors"
                  >
                    <FileText size={16} aria-hidden="true" />
                    <span>{t.nav.quote}</span>
                  </Link>
                </div>
                <div className="flex items-center justify-center space-x-3 mt-4">
                  <Link
                    href={trHref}
                    aria-label="Türkçe"
                    className={cn(
                      "inline-flex p-0 text-sm font-medium rounded transition-all",
                      locale === "tr"
                        ? "border-2 border-red-600 shadow-md scale-110"
                        : "border-2 border-transparent opacity-70 hover:opacity-100 hover:scale-105"
                    )}
                    onClick={() => {
                      trackLanguageSwitch(locale, 'tr');
                      setIsMobileMenuOpen(false);
                    }}
                  >
                    <TRFlag className="w-[40px] h-[27px]" />
                  </Link>
                  <Link
                    href={enHref}
                    aria-label="English"
                    className={cn(
                      "inline-flex p-0 text-sm font-medium rounded transition-all",
                      locale === "en"
                        ? "border-2 border-blue-600 shadow-md scale-110"
                        : "border-2 border-transparent opacity-70 hover:opacity-100 hover:scale-105"
                    )}
                    onClick={() => {
                      trackLanguageSwitch(locale, 'en');
                      setIsMobileMenuOpen(false);
                    }}
                  >
                    <UKFlag className="w-[40px] h-[27px]" />
                  </Link>
                </div>
              </nav>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
