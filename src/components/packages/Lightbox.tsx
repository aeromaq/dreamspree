'use client';
import { useRef, useState, type KeyboardEvent } from 'react';
import { Icon } from '@/components/ui/Icon';
import { Picture } from '@/components/ui/Picture';
import { motion } from '@/lib/motion';
import type { TravelPackage } from '@/types';

/** Photo viewer shown in the modal: previous / next buttons and arrow keys. */
export function Lightbox({ p, start }: { p: TravelPackage; start: number }) {
  const [idx, setIdx] = useState(start);
  const n = p.images.length;
  const root = useRef<HTMLDivElement>(null);
  const prevBtn = useRef<HTMLButtonElement>(null);
  const nextBtn = useRef<HTMLButtonElement>(null);
  const go = (to: number, dir: 'prev' | 'next') => {
    setIdx((to + n) % n);
    requestAnimationFrame(() => { motion.tabIn(root.current); (dir === 'next' ? nextBtn : prevBtn).current?.focus(); });
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(idx + 1, 'next'); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx - 1, 'prev'); }
  };
  return (
    <div className="lightbox" style={{ display: 'grid', gap: '1rem' }} ref={root} onKeyDown={onKey}>
      <div className="ratio ratio--3x2" style={{ borderRadius: 'var(--r-lg)', overflow: 'hidden', background: 'var(--color-surface-muted)' }}>
        <Picture key={idx} id={p.images[idx]} alt={`${p.destination} photo ${idx + 1}`} w={1200} h={800} label={p.destination} />
      </div>
      <div className="cluster" style={{ justifyContent: 'space-between' }}>
        <button ref={prevBtn} type="button" className="btn btn--ghost btn--sm" onClick={() => go(idx - 1, 'prev')}><Icon name="chevronLeft" /> Previous</button>
        <span className="small muted">{idx + 1} of {n} · Sample photography (Unsplash)</span>
        <button ref={nextBtn} type="button" className="btn btn--ghost btn--sm" onClick={() => go(idx + 1, 'next')}>Next <Icon name="chevronRight" /></button>
      </div>
    </div>
  );
}
