import type { NextConfig } from 'next';

/** Addresses the CMS editor is opened at (space-separated). Its Preview panel frames /preview. */
const CMS_ADMIN_ORIGINS = process.env.CMS_ADMIN_ORIGINS
  || 'https://api-three-delta-79.vercel.app https://dreamspree-cms.vercel.app https://api-dreamspree-travel.vercel.app';

/** Where the CMS keeps photos (the R2 media bucket). Visitors load them from this site's own
    /images/… and /original_images/… addresses, so no browser has to reach the storage host
    (r2.dev addresses are often blocked by security filters, and are not cached). */
const MEDIA_ORIGIN = (process.env.MEDIA_ORIGIN || 'https://pub-0e76ad77c22d4bd99df6bdd609553532.r2.dev').replace(/\/+$/, '');

/** The billing system (dsais) stays on the old HostGator server. Every /dsais address on this
    site is passed through to it unchanged, so staff keep using https://dreamspreetravel.com/dsais.
    Before dreamspreetravel.com points at Vercel, set DSAIS_ORIGIN to a name that still reaches the
    old server (e.g. https://legacy.dreamspreetravel.com), or /dsais would loop back to this site. */
const DSAIS_ORIGIN = (process.env.DSAIS_ORIGIN || 'https://dreamspreetravel.com').replace(/\/+$/, '');
/** /dsais and anything below it (but not e.g. /dsaisx). */
const DSAIS_PATH = '/dsais/:path*';
/** Every address except dsais, for rules that must not touch the billing system's own responses. */
const NOT_DSAIS = '/:path((?!dsais(?:/|$)).*)';

/** Old static-demo URLs (index.html, package.html?id=…) keep working after the move to clean routes. */
const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  agentRules: false,
  // dsais's server adds a trailing slash (/dsais → /dsais/), so Next's own slash removal would bounce
  // requests back and forth. It is switched off here and done below for this site's pages only.
  skipTrailingSlashRedirect: true,
  images: {
    remotePatterns: [{ protocol: 'https', hostname: 'images.unsplash.com' }],
  },
  async redirects() {
    return [
      // Website pages: drop a trailing slash (/explore/ → /explore), as Next does by default
      { source: '/:path((?!dsais(?:/|$)).+)/', destination: '/:path', permanent: true },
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
        // The billing system, served by the old server (see DSAIS_ORIGIN)
        // The bare address goes to the app's entry file: a proxied "/dsais/" loses its slash, and
        // the old server would answer "/dsais" with a redirect back to "/dsais/"
        { source: '/dsais', destination: `${DSAIS_ORIGIN}/dsais/index.php` },
        { source: '/dsais/', destination: `${DSAIS_ORIGIN}/dsais/index.php` },
        { source: DSAIS_PATH, destination: `${DSAIS_ORIGIN}/dsais/:path*` },
      ],
    };
  },
  async headers() {
    return [
      // dsais pages keep exactly the headers its own server sends
      {
        source: NOT_DSAIS,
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
      { source: '/:path((?!preview$|dsais(?:/|$)).*)', headers: [{ key: 'X-Frame-Options', value: 'SAMEORIGIN' }] },
      // …except the CMS editor, whose Preview panel shows /preview
      { source: '/preview', headers: [{ key: 'Content-Security-Policy', value: `frame-ancestors 'self' ${CMS_ADMIN_ORIGINS}` }] },
    ];
  },
};

export default nextConfig;
