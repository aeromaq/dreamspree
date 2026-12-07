'use client';
/* A link to the page you are already on (the logo on the homepage, "About" on the
   About page …) is a no-op for the Next.js router, so the page stayed where it was.
   Scroll back to the top instead, as a full page load would. Links with a #section,
   new-tab and modified clicks are left to the browser and the router. */
import { useEffect } from 'react';

export function SameRouteScroll() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.hash) return;
      if (url.pathname !== location.pathname || url.search !== location.search) return;
      // Follows the CSS scroll-behavior: smooth, or instant with reduced motion
      window.scrollTo({ top: 0 });
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);
  return null;
}
