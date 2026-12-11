import type { NextConfig } from 'next';

/**
 * Content-Security-Policy: браузер виконає скрипти лише з нашого домену та
 * перевірених сервісів аналітики (Google, Meta, TikTok). Чужий скрипт, підкинутий
 * через XSS або зламаний CDN, не завантажиться; сторінку не вставлять у чужий iframe,
 * а форми не відправлять дані на чужий сервер.
 */
const isDev = process.env.NODE_ENV !== 'production';
const SCRIPT_HOSTS = [
  'https://*.googletagmanager.com',
  'https://*.google-analytics.com',
  'https://*.google.com',
  'https://*.googleadservices.com',
  'https://*.doubleclick.net',
  'https://connect.facebook.net',
  'https://*.tiktok.com',
  'https://*.tiktokw.us',
];
const CSP = [
  "default-src 'self'",
  // 'unsafe-inline' потрібен для ініціалізації gtag/pixel і гідрації Next.js
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''} ${SCRIPT_HOSTS.join(' ')}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "connect-src 'self' https:" + (isDev ? ' ws: http://localhost:*' : ''),
  "frame-src 'self' https://*.google.com https://*.doubleclick.net https://*.facebook.com https://*.tiktok.com",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "media-src 'self' https: blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  ...(isDev ? [] : ['upgrade-insecure-requests']),
].join('; ');

const nextConfig: NextConfig = {
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200],
    imageSizes: [64, 96, 128, 256, 384],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'mma.in.ua',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'cdn.mma.ua',
        port: '',
        pathname: '/**',
      },
    ],
  },
  poweredByHeader: false,
  // pdfkit читає свої метрики шрифтів із диска, а PDF-прайс — шрифти з assets/fonts
  serverExternalPackages: ['pdfkit'],
  outputFileTracingIncludes: {
    '/api/dropshipping/price-list': ['./assets/fonts/**/*'],
  },
  async redirects() {
    return [
      {
        // старе посилання «PDF» (так його відкриває застосунок 1.3) → готовий PDF; ?view=print — версія з фото
        source: '/dropshipping/price-list',
        missing: [{ type: 'query', key: 'view' }],
        destination: '/api/dropshipping/price-list?format=pdf&inStock=1',
        permanent: false,
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: CSP },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin-allow-popups' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
        ],
      },
      {
        // service worker завжди свіжий
        source: '/sw.js',
        headers: [{ key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' }],
      },
      {
        source: '/admin/:path*',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
          { key: 'Cache-Control', value: 'no-store' },
        ],
      },
    ];
  },
};

export default nextConfig;
