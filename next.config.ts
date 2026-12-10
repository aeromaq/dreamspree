import type { NextConfig } from 'next';

/** Addresses the CMS editor is opened at (space-separated). Its Preview panel frames /preview. */
const CMS_ADMIN_ORIGINS = process.env.CMS_ADMIN_ORIGINS
  || 'https://api-three-delta-79.vercel.app https://dreamspree-cms.vercel.app https://api-dreamspree-travel.vercel.app';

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
      // No other site may show these pages in a frame…
      { source: '/:path((?!preview$).*)', headers: [{ key: 'X-Frame-Options', value: 'SAMEORIGIN' }] },
      // …except the CMS editor, whose Preview panel shows /preview
      { source: '/preview', headers: [{ key: 'Content-Security-Policy', value: `frame-ancestors 'self' ${CMS_ADMIN_ORIGINS}` }] },
    ];
  },
};

export default nextConfig;
