import type { NextConfig } from 'next';
import createWithVercelToolbar from '@vercel/toolbar/plugins/next';

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
    formats: ['image/avif', 'image/webp'],
    qualities: [55, 60, 75],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 31536000,
  },
  compress: true,
  experimental: {
    inlineCss: true,
    optimizePackageImports: ['lucide-react'],
  },
  poweredByHeader: false,
  reactStrictMode: true,
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin-allow-popups' },
        ],
      },
      {
        source: '/:all*(svg|jpg|jpeg|png|webp|avif|gif|ico|woff2)',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      {
        source: '/konteyner/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
    ];
  },
  async redirects() {
    return [
      { source: '/en/hakkimizda',   destination: '/en/about',      permanent: true },
      { source: '/en/iletisim',     destination: '/en/contact',    permanent: true },
      { source: '/en/konteynerler', destination: '/en/containers', permanent: true },
      { source: '/en/hizmetlerimiz',destination: '/en/services',   permanent: true },
      { source: '/en/teklif-al',    destination: '/en/quote',      permanent: true },
      { source: '/en/maliyet-hesaplayici', destination: '/en/cost-calculator', permanent: true },
      { source: '/en/satilik-konteyner', destination: '/en/containers-for-sale', permanent: true },
      { source: '/en/kvkk-aydinlatma-metni', destination: '/en/privacy-notice', permanent: true },
      { source: '/en/cerez-politikasi', destination: '/en/cookie-policy', permanent: true },
      { source: '/en/ihracat', destination: '/en/export', permanent: true },
      { source: '/en.html', destination: '/en', permanent: true },

      // Search Console (Ara 2026): ana sayfa kalıcı olarak /tr'ye gider
      // (middleware'in varsayılan 307'si yerine 308 → sinyaller /tr'de birleşir)
      { source: '/', destination: '/tr', permanent: true },

      // Eski statik site URL'leri — 404 yerine en yakın güncel sayfaya
      { source: '/index.html',         destination: '/tr',              permanent: true },
      { source: '/tr/index.html',      destination: '/tr',              permanent: true },
      { source: '/en/index.html',      destination: '/en',              permanent: true },
      { source: '/tr/konteynerlar',    destination: '/tr/konteynerler', permanent: true },
      { source: '/tr/konteynerlar/:path*', destination: '/tr/konteynerler', permanent: true },
      { source: '/tr/services/:path+', destination: '/tr/hizmetlerimiz', permanent: true },
    ];
  },
  async rewrites() {
    return [
      { source: '/en/about',      destination: '/en/hakkimizda' },
      { source: '/en/services',   destination: '/en/hizmetlerimiz' },
      { source: '/en/containers', destination: '/en/konteynerler' },
      { source: '/en/contact',    destination: '/en/iletisim' },
      { source: '/en/quote',      destination: '/en/teklif-al' },
      { source: '/en/cost-calculator', destination: '/en/maliyet-hesaplayici' },
      { source: '/en/containers-for-sale', destination: '/en/satilik-konteyner' },
      { source: '/en/privacy-notice', destination: '/en/kvkk-aydinlatma-metni' },
      { source: '/en/cookie-policy', destination: '/en/cerez-politikasi' },
      { source: '/en/export', destination: '/en/ihracat' },
    ];
  },
};

const withVercelToolbar = createWithVercelToolbar();
export default withVercelToolbar(nextConfig);
