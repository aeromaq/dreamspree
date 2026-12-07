'use client';
/* Motion layer (GSAP 3 + ScrollTrigger), ported from the prototype's animations.js.
   Every hook degrades gracefully: with prefers-reduced-motion (or on the server)
   transitions are instant and callbacks run straight away. Content is never hidden
   waiting for an animation, so pages stay readable and focusable. */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

let registered = false;
function ready(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (!registered) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.defaults({ ease: 'power3.out', duration: 0.8 });
    registered = true;
  }
  return true;
}
export const motionEnabled = ready;

const isMobile = () => window.matchMedia('(max-width: 767px)').matches;
const refresh = () => ScrollTrigger.refresh();
type El = Element | null | undefined;
type Done = (() => void) | undefined;

export const motion = {
  expand(panel: HTMLElement) {
    if (!ready()) { panel.style.height = 'auto'; return; }
    gsap.killTweensOf(panel);
    gsap.set(panel, { height: 'auto' });
    gsap.from(panel, { height: 0, duration: 0.45, ease: 'power2.inOut', onComplete: refresh });
    if (panel.firstElementChild) gsap.from(panel.firstElementChild, { autoAlpha: 0, y: -6, duration: 0.4, delay: 0.1 });
  },
  collapse(panel: HTMLElement) {
    if (!ready()) { panel.style.height = '0px'; return; }
    gsap.killTweensOf(panel);
    gsap.to(panel, { height: 0, duration: 0.35, ease: 'power2.inOut', onComplete: refresh });
  },
  tabIn(panel: El) {
    if (!panel || !ready()) return;
    gsap.fromTo(panel, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.45, clearProps: 'transform,opacity' });
  },
  modalIn(root: HTMLElement, dialog: HTMLElement, cb?: Done) {
    if (!ready()) { cb?.(); return; }
    gsap.fromTo(root.querySelector('.modal__backdrop'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 });
    gsap.fromTo(dialog, { autoAlpha: 0, y: isMobile() ? 40 : 24, scale: isMobile() ? 1 : 0.97 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.45, ease: 'power3.out', clearProps: 'transform', onComplete: cb });
  },
  modalOut(root: HTMLElement, dialog: HTMLElement, cb?: Done) {
    if (!ready()) { cb?.(); return; }
    const backdrop = root.querySelector('.modal__backdrop');
    gsap.to(dialog, { autoAlpha: 0, y: 16, duration: 0.25, ease: 'power2.in' });
    gsap.to(backdrop, { autoAlpha: 0, duration: 0.3, onComplete: () => { gsap.set([dialog, backdrop], { clearProps: 'all' }); cb?.(); } });
  },
  drawerIn(drawer: HTMLElement, cb?: Done) {
    if (!ready()) { cb?.(); return; }
    const p = drawer.querySelector('.drawer__panel');
    gsap.fromTo(drawer.querySelector('.drawer__backdrop'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 });
    gsap.fromTo(p, { xPercent: 100 }, { xPercent: 0, duration: 0.45, ease: 'power3.out', onComplete: cb });
    const links = p?.querySelectorAll('.drawer__nav a, .mini-item');
    if (links?.length) gsap.from(links, { autoAlpha: 0, x: 24, stagger: 0.04, duration: 0.4, delay: 0.15, clearProps: 'opacity,visibility,transform' });
  },
  drawerOut(drawer: HTMLElement, cb?: Done) {
    if (!ready()) { cb?.(); return; }
    const p = drawer.querySelector('.drawer__panel'), backdrop = drawer.querySelector('.drawer__backdrop');
    gsap.to(p, { xPercent: 100, duration: 0.3, ease: 'power2.in' });
    gsap.to(backdrop, { autoAlpha: 0, duration: 0.3, onComplete: () => { gsap.set([p, backdrop], { clearProps: 'all' }); cb?.(); } });
  },
  toastIn(t: El) {
    if (!t || !ready()) return;
    gsap.from(t, { autoAlpha: 0, y: 20, scale: 0.96, duration: 0.4 });
  },
  toastOut(t: El, cb?: Done) {
    if (!t || !ready()) { cb?.(); return; }
    gsap.to(t, { autoAlpha: 0, y: 10, duration: 0.3, onComplete: cb });
  },
  pop(el: El) {
    if (!el || !ready()) return;
    gsap.fromTo(el, { scale: 0.8 }, { scale: 1, duration: 0.5, ease: 'elastic.out(1, 0.45)', clearProps: 'transform' });
  },
  shake(el: El) {
    if (!el || !ready()) return;
    gsap.fromTo(el, { x: -6 }, { x: 0, duration: 0.5, ease: 'elastic.out(1, 0.3)', clearProps: 'transform' });
  },
  /** Animate a number from its previous value; falls back to setting the text. */
  countTo(el: HTMLElement | null, value: number, fmt: (n: number) => string) {
    if (!el) return;
    const from = parseFloat(el.dataset.value || '0') || 0;
    el.dataset.value = String(value);
    if (!ready() || from === value) { el.textContent = fmt(value); return; }
    const obj = { v: from };
    gsap.to(obj, { v: value, duration: 0.6, ease: 'power2.out', onUpdate: () => { el.textContent = fmt(obj.v); } });
    const accent = getComputedStyle(document.documentElement).getPropertyValue('--color-primary-strong').trim() || 'inherit';
    gsap.fromTo(el, { scale: 1.06, color: accent }, { scale: 1, color: '', duration: 0.6, clearProps: 'color,transform' });
  },
  revealNew(container: El) {
    if (!container || !container.children.length || !ready()) return;
    gsap.fromTo(container.children, { opacity: 0, y: 24 }, { opacity: 1, y: 0, stagger: 0.05, duration: 0.5, clearProps: 'transform,opacity', onComplete: refresh });
  },
  stepIn(el: El) {
    if (!el || !ready()) return;
    gsap.fromTo(el, { opacity: 0, x: 32 }, { opacity: 1, x: 0, duration: 0.45, clearProps: 'transform,opacity' });
    gsap.fromTo(el.querySelectorAll('[data-step-item]'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, stagger: 0.05, duration: 0.4, delay: 0.08, clearProps: 'transform,opacity' });
  },
  stepOut(el: El, cb?: Done) {
    if (!el || !ready()) { cb?.(); return; }
    gsap.to(el, { autoAlpha: 0, x: -24, duration: 0.3, ease: 'power2.in', onComplete: () => { gsap.set(el, { clearProps: 'all' }); cb?.(); } });
  },
  progress(bar: HTMLElement | null, pct: number, animate = true) {
    if (!bar) return;
    if (!animate || !ready()) { bar.style.width = pct + '%'; return; }
    gsap.to(bar, { width: pct + '%', duration: 0.6, ease: 'power2.out' });
  },
  heroSlideIn(slide: El, intervalMs: number) {
    if (!slide || !ready()) return;
    gsap.fromTo(slide.querySelectorAll('.hero__content > *'), { y: 18 }, { y: 0, duration: 0.6, stagger: 0.06, delay: 0.15, ease: 'power3.out', clearProps: 'transform' });
    const im = slide.querySelector('.hero__media img');
    if (im) gsap.fromTo(im, { scale: 1.07 }, { scale: 1, duration: intervalMs / 1000 + 1, ease: 'none' });
  },
  refresh() { if (ready()) refresh(); },
};

/** Page-level motion: hero intro, inner page heads, header, scroll reveals.
    Returns a cleanup that reverts every tween and ScrollTrigger it created. */
export function runPageMotion(root: HTMLElement): () => void {
  if (!ready()) return () => {};
  const observers: MutationObserver[] = [];
  let ctx: gsap.Context | null = null;
  ctx = gsap.context(() => {
    // Homepage hero intro
    const lines = root.querySelectorAll('[data-hero="line"]');
    if (lines.length) {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.from('.hero__slide.is-active .hero__media img', { scale: 1.1, duration: 1.4, ease: 'power2.out' }, 0)
        .from('[data-hero="eyebrow"]', { autoAlpha: 0, y: 16, duration: 0.6 }, 0.2)
        .from(lines, { yPercent: 125, duration: 0.8, stagger: 0.1 }, 0.25)
        .from('[data-hero="lede"]', { autoAlpha: 0, y: 20, duration: 0.7 }, 0.75)
        .from('[data-hero="ctas"] > *', { autoAlpha: 0, y: 16, stagger: 0.08, duration: 0.6 }, 0.95)
        .from('[data-hero="search"]', { autoAlpha: 0, y: 40, duration: 0.8 }, 1.05);
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px)', () => {
        gsap.to('.hero__slide.is-active .hero__media img', { yPercent: 10, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      });
    }
    // Inner page heads
    const head = root.querySelector('.page-head');
    if (head) {
      gsap.from(head.querySelectorAll('.page-head__inner > div > *'), { autoAlpha: 0, y: 12, stagger: 0.07, duration: 0.5 });
      const a = head.querySelector('.page-head__actions');
      if (a) gsap.from(a, { autoAlpha: 0, y: 8, duration: 0.5, delay: 0.25 });
    }
    // Scroll reveals: motion only, never opacity, so content is always readable
    root.querySelectorAll<HTMLElement>('[data-reveal]').forEach(el => {
      gsap.fromTo(el, { y: 22 }, { y: 0, duration: 0.6, clearProps: 'transform', scrollTrigger: { trigger: el, start: 'top 95%', once: true } });
    });
    root.querySelectorAll<HTMLElement>('[data-stagger]').forEach(group => {
      const run = () => {
        const items = Array.from(group.children).filter(c => !(c as HTMLElement).dataset.animated) as HTMLElement[];
        if (!items.length) return;
        items.forEach(i => { i.dataset.animated = '1'; });
        const tween = () => gsap.fromTo(items, { y: 22 }, { y: 0, duration: 0.6, stagger: { each: 0.05, from: 'start' }, clearProps: 'transform', scrollTrigger: { trigger: group, start: 'top 95%', once: true } });
        // Synchronous calls are captured by the context; later ones (new children) are added to it
        if (ctx) ctx.add(tween); else tween();
      };
      run();
      // Content rendered later (client-side lists) is picked up too
      const mo = new MutationObserver(() => requestAnimationFrame(run));
      mo.observe(group, { childList: true });
      observers.push(mo);
    });
  }, root);
  const onLoad = () => refresh();
  window.addEventListener('load', onLoad);
  requestAnimationFrame(refresh);
  return () => {
    observers.forEach(o => o.disconnect());
    window.removeEventListener('load', onLoad);
    root.querySelectorAll<HTMLElement>('[data-animated]').forEach(el => { delete el.dataset.animated; });
    ctx?.revert();
  };
}
