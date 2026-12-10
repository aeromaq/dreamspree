'use client';
/* Photo viewer shown in the modal. The photos sit in a horizontal scroll-snap track,
   so on a phone you swipe between them with the browser's own momentum; the round
   arrows on the photo, the thumbnails and the arrow keys move the same track. */
import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Icon } from '@/components/ui/Icon';
import { Picture } from '@/components/ui/Picture';
import { imageKey } from '@/lib/images';
import type { TravelPackage } from '@/types';

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function Lightbox({ p, start }: { p: TravelPackage; start: number }) {
  const n = p.images.length;
  const [idx, setIdx] = useState(start);
  const track = useRef<HTMLDivElement>(null);
  const thumbs = useRef<HTMLDivElement>(null);
  // Photo a button or key is sliding to; scroll positions on the way are not reported
  const target = useRef<number | null>(null);

  // Open on the photo that was clicked, without an animated scroll
  useLayoutEffect(() => {
    const el = track.current;
    if (el) el.scrollLeft = start * el.clientWidth;
  }, [start]);

  // Keep the active thumbnail in view (only the strip scrolls, never the dialog)
  const showThumb = (i: number) => {
    const strip = thumbs.current, t = strip?.children[i] as HTMLElement | undefined;
    if (!strip || !t) return;
    if (t.offsetLeft < strip.scrollLeft) strip.scrollLeft = t.offsetLeft;
    else if (t.offsetLeft + t.offsetWidth > strip.scrollLeft + strip.clientWidth) strip.scrollLeft = t.offsetLeft + t.offsetWidth - strip.clientWidth;
  };

  const goTo = (to: number) => {
    const el = track.current;
    if (!el) return;
    const i = (to + n) % n;
    // Wrapping round (last → first) jumps instead of sliding back past every photo
    const wraps = Math.abs(i - idx) > 1;
    target.current = i;
    // Fallback where scrollend is not supported, or the track was already there
    window.setTimeout(() => { if (target.current === i) target.current = null; }, 700);
    el.scrollTo({ left: i * el.clientWidth, behavior: wraps || reducedMotion() ? 'instant' : 'smooth' });
    setIdx(i);
    showThumb(i);
  };

  // A swipe (or any scroll of the track) updates the counter and thumbnails
  const onScroll = () => {
    const el = track.current;
    if (!el || !el.clientWidth) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (target.current !== null) { if (i === target.current) target.current = null; return; }
    if (i !== idx && i >= 0 && i < n) { setIdx(i); showThumb(i); }
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(idx + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(idx - 1); }
  };

  return (
    <div className="lb" onKeyDown={onKey} role="region" aria-roledescription="carousel" aria-label={`${p.destination} photos`}>
      <div className="lb__stage">
        <div className="lb__track" ref={track} onScroll={onScroll} onScrollEnd={() => { target.current = null; onScroll(); }}
          onPointerDown={() => { target.current = null; }}>
          {p.images.map((id, i) => (
            <div key={imageKey(id) + i} className="lb__slide" role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${n}`} aria-hidden={i !== idx}>
              <Picture id={id} alt={`${p.destination} photo ${i + 1}`} w={1200} h={800} label={p.destination} eager />
            </div>
          ))}
        </div>
        <button type="button" className="lb__nav lb__nav--prev" aria-label="Previous photo" onClick={() => goTo(idx - 1)}><Icon name="chevronLeft" /></button>
        <button type="button" className="lb__nav lb__nav--next" aria-label="Next photo" onClick={() => goTo(idx + 1)}><Icon name="chevronRight" /></button>
        <span className="lb__count" aria-hidden="true">{idx + 1} / {n}</span>
      </div>

      <div className="lb__thumbs" ref={thumbs}>
        {p.images.map((id, i) => (
          <button key={imageKey(id) + i} type="button" className={`lb__thumb${i === idx ? ' is-active' : ''}`}
            aria-label={`Show photo ${i + 1} of ${n}`} aria-current={i === idx ? 'true' : undefined} onClick={() => goTo(i)}>
            <Picture id={id} alt="" w={180} h={120} label={String(i + 1)} />
          </button>
        ))}
      </div>

      <p className="lb__caption">
        <span aria-live="polite">Photo {idx + 1} of {n}</span>
        <span>Sample photography (Unsplash)</span>
      </p>
    </div>
  );
}
