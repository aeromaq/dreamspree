import type { NextConfig } from 'next';

/** Addresses the CMS editor is opened at (space-separated). Its Preview panel frames /preview. */
const CMS_ADMIN_ORIGINS = process.env.CMS_ADMIN_ORIGINS
  || 'https://api-three-delta-79.vercel.app https://dreamspree-cms.vercel.app https://api-dreamspree-travel.vercel.app';

/** Where the CMS keeps photos (the R2 media bucket). Visitors load them from this site's own
    /images/… and /original_images/… addresses, so no browser has to reach the storage host
    (r2.dev addresses are often blocked by security filters, and are not cached). */
const MEDIA_ORIGIN = (process.env.MEDIA_ORIGIN || 'https://pub-0e76ad77c22d4bd99df6bdd609553532.r2.dev').replace(/\/+$/, '');

/** Old static-demo URLs (index.html, package.html?id=…) keep working after the move to clean routes. */
const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  agentRules: false,
  images: {
    remotePatterns: [{ protocol: 'https', hostname: 'images.unsplash.com' }],
  },
  async redirects() {
    return [
      { source: '/index.html', destination: '/', permanent: true },
      { source: '/explore.html', destination: '/explore', permanent: true },
      {
        source: '/package.html',
        has: [{ type: 'query', key: 'id', value: '(?<id>[a-z0-9-]+)' }],
        destination: '/packages/:id',
        permanent: true,
      },
      { source: '/package.html', destination: '/explore', permanent: false },
      { source: '/visa.html', destination: '/visa', permanent: true },
      { source: '/about.html', destination: '/about', permanent: true },
      { source: '/cart.html', destination: '/cart', permanent: true },
      { source: '/trip-builder.html', destination: '/cart', permanent: true },
    ];
  },
  async rewrites() {
    return {
      // Before the page routes, so the catch-all CMS page route never sees these addresses
      beforeFiles: [
        { source: '/images/:path*', destination: `${MEDIA_ORIGIN}/images/:path*` },
        { source: '/original_images/:path*', destination: `${MEDIA_ORIGIN}/original_images/:path*` },
      ],
    };
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
      // CMS photo files never change (an edited photo gets a new file name)
      ...['/images/:path*', '/original_images/:path*'].map(source => ({
        source,
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
          { key: 'CDN-Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      })),
      // No other site may show these pages in a frame…
      { source: '/:path((?!preview$).*)', headers: [{ key: 'X-Frame-Options', value: 'SAMEORIGIN' }] },
      // …except the CMS editor, whose Preview panel shows /preview
      { source: '/preview', headers: [{ key: 'Content-Security-Policy', value: `frame-ancestors 'self' ${CMS_ADMIN_ORIGINS}` }] },
    ];
  },
};

export default nextConfig;
