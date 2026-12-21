'use client';
/* A row of cards that scrolls sideways (swipe on phones, arrows on larger screens).
   mobileOnly: a normal grid on laptops and desktops, a swipeable row on phones. */
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Icon } from './Icon';

export function Rail({ children, label, mobileOnly, className = '' }: {
  children: ReactNode; label: string; mobileOnly?: boolean; className?: string;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setEdge({ start: el.scrollLeft <= 4, end: el.scrollLeft >= max - 4 });
  }, []);

  useEffect(() => {
    update();
    const el = track.current;
    if (!el) return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [update]);

  const move = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: 'smooth' });
  };

  return (
    <div data-reveal className={`rail${mobileOnly ? ' rail--mobile' : ''}${className ? ` ${className}` : ''}`}>
      <div ref={track} className="rail__track" role="group" aria-label={label} onScroll={update}>
        {children}
      </div>
      <button type="button" className="rail__btn rail__btn--prev" aria-label="Scroll back" onClick={() => move(-1)} disabled={edge.start} tabIndex={-1}>
        <Icon name="chevronLeft" />
      </button>
      <button type="button" className="rail__btn rail__btn--next" aria-label="Scroll for more" onClick={() => move(1)} disabled={edge.end} tabIndex={-1}>
        <Icon name="chevronRight" />
      </button>
    </div>
  );
}
