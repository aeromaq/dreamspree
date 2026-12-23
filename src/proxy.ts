import { NextResponse, type NextRequest } from 'next/server';
import { isProbe } from '@/lib/probe';

/* Turns away addresses that are never pages on this site (vulnerability scanners probe
   thousands of them: /.env, /.git/config, /wp-admin, /phpmyadmin, *.php…) with a plain 404,
   before anything is rendered. Rendering even a "page not found" loads the site's header
   and footer content from the CMS, so a burst of probes used to become a burst of CMS API
   calls, and ran the API out of database connections.

   Real visitors with a mistyped or old link still get the normal "page not found" page:
   this only matches addresses no page here can have. */

export function proxy(request: NextRequest) {
  if (!isProbe(request.nextUrl.pathname)) return NextResponse.next();
  return new NextResponse('Not found', {
    status: 404,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
      'X-Robots-Tag': 'noindex',
    },
  });
}

export const config = {
  // Not for the site's own files, CMS photos, the billing system (dsais, which is PHP and is
  // passed through to the old server), or /.well-known
  matcher: [
    '/((?!_next/|_vercel/|images/|original_images/|assets/|dsais/|dsais$|\\.well-known/|favicon\\.ico$|site\\.webmanifest$).*)',
  ],
};
