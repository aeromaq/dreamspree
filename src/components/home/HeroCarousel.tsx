'use client';
/* Homepage hero carousel; the slides are edited in the CMS (homepage → Hero carousel).
   - The first slide carries the page's main heading and the intro animation.
   - Autoplay advances when the active tab's progress bar (a CSS animation) ends. It
     pauses on mouse hover, while focus is inside, when the browser tab is hidden, or
     via the pause button. No autoplay at all under prefers-reduced-motion (WCAG 2.2.2).
   - Inactive slides are hidden and inert, so their links are never focusable. */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ActionButton } from '@/components/blocks/ActionButton';
import { Icon } from '@/components/ui/Icon';
import { Picture } from '@/components/ui/Picture';
import type { HeroSlide } from '@/lib/cms/blocks';
import { fmtPHP } from '@/lib/format';
import { motion } from '@/lib/motion';

const PauseIcon = () => <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>;
const PlayIcon = () => <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" /></svg>;

function Slide({ s, first }: { s: HeroSlide; first: boolean }) {
  // data-hero marks what the intro animation reveals (first slide only)
  const hero = (name: string) => (first ? { 'data-hero': name } : {});
  return (
    <>
      <div className="hero__media">
        <Picture id={s.image} alt={s.image?.alt || ''} w={2000} h={1250} q={72} eager={first} noFade
          fetchPriority={first ? 'high' : 'low'} label={s.tab_label} />
      </div>
      <div className="container hero__content">
        {s.eyebrow ? <p className="eyebrow eyebrow--light" {...hero('eyebrow')}>{s.eyebrow}</p> : null}
        {first ? (
          <h1 className="display hero__title" id="hero-title">
            <span className="hero__line"><span data-hero="line">{s.title}</span></span>
            {s.accent ? <> <span className="hero__line"><span data-hero="line"><span className="em">{s.accent}</span></span></span></> : null}
          </h1>
        ) : (
          <h2 className="display hero__title">{s.title}{s.accent ? <> <span className="em">{s.accent}</span></> : null}</h2>
        )}
        {s.lede ? <p className="hero__lede" {...hero('lede')}>{s.lede}</p> : null}
        {s.price_from ? <p className="hero__price">From <strong>{fmtPHP(s.price_from)}</strong> per person · sample price</p> : null}
        {s.buttons.length ? (
          <div className="hero__ctas" {...hero('ctas')}>
            {s.buttons.map((b, i) => <ActionButton key={`${b.label}-${i}`} a={b} />)}
          </div>
        ) : null}
      </div>
    </>
  );
}

export function HeroCarousel({ slides: items, autoplaySeconds = 7 }: { slides: HeroSlide[]; autoplaySeconds?: number }) {
  const heroIntervalMs = Math.max(4, autoplaySeconds) * 1000;
  const slides = items.map((s, i) => ({ label: s.tab_label || `Slide ${i + 1}`, node: <Slide s={s} first={i === 0} /> }));
  const n = slides.length;
  const [index, setIndex] = useState(0);
  const [leaving, setLeaving] = useState<number | null>(null);
  const [userPaused, setUserPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [reduce, setReduce] = useState(false);
  const root = useRef<HTMLElement>(null);
  const slideEls = useRef<(HTMLDivElement | null)[]>([]);
  const tabEls = useRef<(HTMLButtonElement | null)[]>([]);
  const moved = useRef(false);
  const touch = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reads a browser-only media query after hydration
    setReduce(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const onVis = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  useEffect(() => {
    if (!moved.current) return;
    motion.heroSlideIn(slideEls.current[index], heroIntervalMs);
    const t = setTimeout(() => setLeaving(null), 800);
    return () => clearTimeout(t);
  }, [index, heroIntervalMs]);

  const go = (i: number, focusTab = false) => {
    const next = (i + n) % n;
    if (next === index) return;
    moved.current = true;
    setLeaving(index);
    setIndex(next);
    if (focusTab) requestAnimationFrame(() => tabEls.current[next]?.focus());
  };

  const paused = reduce || userPaused || hover || focus || hidden;
  const style = { '--hero-interval': `${heroIntervalMs}ms` } as CSSProperties;

  return (
    <section ref={root} className={`hero${n > 1 && !reduce ? ' is-autoplay' : ''}${paused ? ' is-paused' : ''}`} style={style}
      aria-roledescription="carousel" aria-label="Featured trips and campaigns"
      onPointerEnter={e => { if (e.pointerType === 'mouse') setHover(true); }}
      onPointerLeave={e => { if (e.pointerType === 'mouse') setHover(false); }}
      onFocus={() => setFocus(true)}
      onBlur={e => { if (!root.current?.contains(e.relatedTarget as Node)) setFocus(false); }}>
      <div className="hero__slides" aria-live={paused ? 'polite' : 'off'}
        onTouchStart={e => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
        onTouchEnd={e => {
          const t0 = touch.current; touch.current = null;
          if (!t0) return;
          const dx = e.changedTouches[0].clientX - t0.x, dy = e.changedTouches[0].clientY - t0.y;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.2) go(index + (dx < 0 ? 1 : -1));
        }}>
        {slides.map((s, i) => (
          <div key={`${s.label}-${i}`} ref={el => { slideEls.current[i] = el; }}
            className={`hero__slide${i === index ? ' is-active' : ''}${i === leaving ? ' is-leaving' : ''}`}
            role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${n}: ${s.label}`}
            aria-hidden={i === index ? undefined : true} inert={i !== index}>
            {s.node}
          </div>
        ))}
      </div>
      {n > 1 ? (
        <div className="container hero__controls"
          onAnimationEnd={e => { if ((e.target as HTMLElement).closest('.hero__tab') === tabEls.current[index] && !reduce) go(index + 1); }}>
          <div className="hero__tabs" role="group" aria-label="Choose a featured trip">
            {slides.map((s, i) => (
              <button key={`${s.label}-${i}`} ref={el => { tabEls.current[i] = el; }} type="button" className="hero__tab"
                aria-label={`Show slide ${i + 1} of ${n}: ${s.label}`} aria-current={i === index ? true : undefined}
                onClick={() => go(i)}
                onKeyDown={e => {
                  if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1, true); }
                  if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1, true); }
                }}>
                <span className="hero__tab-label">{s.label}</span>
                <span className="hero__tab-bar" aria-hidden="true"><i /></span>
              </button>
            ))}
          </div>
          <div className="hero__nav">
            <button type="button" className="hero__btn" aria-label="Previous slide" onClick={() => go(index - 1)}><Icon name="chevronLeft" /></button>
            <button type="button" className="hero__btn" aria-label={userPaused ? 'Play slideshow' : 'Pause slideshow'} onClick={() => setUserPaused(p => !p)}>
              {userPaused ? <PlayIcon /> : <PauseIcon />}
            </button>
            <button type="button" className="hero__btn" aria-label="Next slide" onClick={() => go(index + 1)}><Icon name="chevronRight" /></button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
