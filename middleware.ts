import { NextRequest, NextResponse } from 'next/server';
import { precompute } from 'flags/next';
import { getKeywordConfig } from '@/lib/keyword-config';
import {
  AB_COOKIE_NAME,
  AB_QUOTE_FORM_COOKIE,
  AB_STICKY_BAR_COOKIE,
} from '@/lib/ab-constants';
import { getOrGenerateVisitorId } from '@/lib/ab-visitor';
import { homeFlags, quoteFormTest, salesPageFlags, stickyBarTest } from '@/flags';

const locales = ['tr', 'en'];
const defaultLocale = 'tr';

const COOKIE_OPTS = {
  path: '/',
  maxAge: 60 * 60 * 24 * 90,
  sameSite: 'lax' as const,
};

function attachAbCookies(
  request: NextRequest,
  response: NextResponse,
  visitorId: string,
  stickyVariant: string,
  quoteFormVariant: string,
) {
  if (!request.cookies.get(AB_COOKIE_NAME)?.value) {
    response.cookies.set(AB_COOKIE_NAME, visitorId, COOKIE_OPTS);
  }
  if (request.cookies.get(AB_STICKY_BAR_COOKIE)?.value !== stickyVariant) {
    response.cookies.set(AB_STICKY_BAR_COOKIE, stickyVariant, COOKIE_OPTS);
  }
  if (request.cookies.get(AB_QUOTE_FORM_COOKIE)?.value !== quoteFormVariant) {
    response.cookies.set(AB_QUOTE_FORM_COOKIE, quoteFormVariant, COOKIE_OPTS);
  }
  return response;
}

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const hostname = request.headers.get('host') ?? '';

  // www → non-www 301 yönlendirmesi
  if (hostname.startsWith('www.')) {
    const nonWwwHost = hostname.replace(/^www\./, '');
    const url = request.nextUrl.clone();
    url.host = nonWwwHost;
    return NextResponse.redirect(url, { status: 301 });
  }

  // admin.pekcon.com → /admin'e yönlendir
  if (hostname.startsWith('admin.') && pathname === '/') {
    return NextResponse.redirect(new URL('/admin', request.url));
  }

  // /undefined/* → /tr/* yönlendirmesi
  if (pathname.startsWith('/undefined/')) {
    const cleanPath = pathname.replace('/undefined/', '/tr/');
    return NextResponse.redirect(new URL(cleanPath, request.url), 301);
  }

  // Reklam trafiği: /tr/konteynerler (ölçü/teknik sayfası, mobil dönüşüm %7,5)
  // → /tr/satilik-konteyner. Hangi reklam/site bağlantısından gelirse gelsin
  // gclid/gbraid/wbraid veya utm_medium=cpc taşıyan istekler satış sayfasına
  // gider; sorgu dizesi aynen korunur (GA4/Ads ilişkilendirmesi bozulmaz).
  // Organik ve site içi ziyaretler ölçü sayfasında kalır (302 = SEO etkisi yok).
  if (pathname === '/tr/konteynerler' || pathname === '/tr/konteynerler/') {
    const sp = request.nextUrl.searchParams;
    const isPaid =
      sp.has('gclid') || sp.has('gbraid') || sp.has('wbraid') ||
      sp.get('utm_medium')?.toLowerCase() === 'cpc';
    if (isPaid) {
      const url = request.nextUrl.clone();
      url.pathname = '/tr/satilik-konteyner';
      return NextResponse.redirect(url, 302);
    }
  }

  // Google Ads dinamik keyword: /tr?keyword=x → önceden oluşturulmuş
  // /tr/k/x sayfası (rewrite; adres çubuğundaki URL ve sorgu dizesi değişmez).
  // Ana sayfa böylece statik kalır, her reklam tıklaması sunucuda render edilmez.
  const homeMatch = pathname.match(/^\/(tr|en)\/?$/);
  const keyword = request.nextUrl.searchParams.get('keyword');
  if (homeMatch && keyword && getKeywordConfig(homeMatch[1], keyword)) {
    const visitorId = await getOrGenerateVisitorId(request.cookies, request.headers);
    const [stickyVariant, quoteFormVariant] = await Promise.all([
      stickyBarTest(),
      quoteFormTest(),
    ]);
    const url = request.nextUrl.clone();
    url.pathname = `/${homeMatch[1]}/k/${keyword}`;
    return attachAbCookies(request, NextResponse.rewrite(url), visitorId, stickyVariant, quoteFormVariant);
  }

  // Ana sayfa A/B testi (precompute): statik varyant sayfasına rewrite eder,
  // adres çubuğundaki URL (/tr veya /en) ve canonical değişmez.
  if (homeMatch) {
    const visitorId = await getOrGenerateVisitorId(request.cookies, request.headers);
    const [code, stickyVariant, quoteFormVariant] = await Promise.all([
      precompute(homeFlags),
      stickyBarTest(),
      quoteFormTest(),
    ]);
    const url = request.nextUrl.clone();
    url.pathname = `/${homeMatch[1]}/v/${code}`;
    return attachAbCookies(request, NextResponse.rewrite(url), visitorId, stickyVariant, quoteFormVariant);
  }

  // Satılık Konteyner sayfası A/B testi (precompute): statik varyant sayfasına rewrite
  const isTrSales = pathname === '/tr/satilik-konteyner' || pathname === '/tr/satilik-konteyner/';
  const isEnSales = pathname === '/en/containers-for-sale' || pathname === '/en/containers-for-sale/';
  if (isTrSales || isEnSales) {
    const visitorId = await getOrGenerateVisitorId(request.cookies, request.headers);
    const [code, stickyVariant, quoteFormVariant] = await Promise.all([
      precompute(salesPageFlags),
      stickyBarTest(),
      quoteFormTest(),
    ]);
    const url = request.nextUrl.clone();
    url.pathname = `/${isTrSales ? 'tr' : 'en'}/satilik-konteyner/v/${code}`;
    return attachAbCookies(request, NextResponse.rewrite(url), visitorId, stickyVariant, quoteFormVariant);
  }

  // Check if pathname already has a locale
  const pathnameHasLocale = locales.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  );

  if (pathnameHasLocale) {
    const visitorId = await getOrGenerateVisitorId(request.cookies, request.headers);
    const [stickyVariant, quoteFormVariant] = await Promise.all([
      stickyBarTest(),
      quoteFormTest(),
    ]);
    return attachAbCookies(request, NextResponse.next(), visitorId, stickyVariant, quoteFormVariant);
  }

  // Redirect to default locale if no locale in path
  request.nextUrl.pathname = `/${defaultLocale}${pathname}`;
  return NextResponse.redirect(request.nextUrl);
}

export const config = {
  matcher: [
    // Skip all internal paths (_next, api, static files, public assets)
    '/((?!admin|api|\\.well-known|_next/static|_next/image|favicon.ico|sitemap\\.xml|robots\\.txt|llms\\.txt|images|icons|.*\\.jpg|.*\\.jpeg|.*\\.png|.*\\.svg|.*\\.gif|.*\\.webp|.*\\.ico).*)',
  ],
};
