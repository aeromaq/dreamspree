'use client';
/* Runs the page-level motion (hero intro, page head, scroll reveals) for each route,
   and reverts it when the route changes. */
import { gsap } from 'gsap';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { motionEnabled, runPageMotion } from '@/lib/motion';

let headerDone = false;

export function PageMotion() {
  const pathname = usePathname();

  useEffect(() => {
    if (!motionEnabled()) return;
    document.documentElement.classList.add('gsap-ready');
    // The header slides in once, on the first page load (not over the home hero)
    if (!headerDone) {
      headerDone = true;
      const h = document.querySelector('.site-header');
      if (h && !h.classList.contains('site-header--over')) gsap.from(h, { y: -16, autoAlpha: 0, duration: 0.6, clearProps: 'all' });
    }
    // Keyboard focus inside content that has not finished its reveal completes it at once
    const onFocus = (e: FocusEvent) => {
      const host = (e.target as HTMLElement).closest?.('[data-reveal], [data-stagger] > *');
      if (host && parseFloat(getComputedStyle(host).opacity) < 1) { gsap.killTweensOf(host); gsap.set(host, { clearProps: 'opacity,transform' }); }
    };
    document.addEventListener('focusin', onFocus);
    return () => document.removeEventListener('focusin', onFocus);
  }, []);

  useEffect(() => {
    const main = document.getElementById('main');
    if (!main) return;
    // Wait a frame so the new route's content is in the DOM
    let cleanup = () => {};
    const raf = requestAnimationFrame(() => { cleanup = runPageMotion(main); });
    return () => { cancelAnimationFrame(raf); cleanup(); };
  }, [pathname]);

  return null;
}
