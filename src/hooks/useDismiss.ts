'use client';
import { useEffect, type RefObject } from 'react';

/** Calls onDismiss when the user clicks outside `ref` while `open` is true. */
export function useDismiss(ref: RefObject<HTMLElement | null>, open: boolean, onDismiss: () => void) {
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onDismiss();
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [ref, open, onDismiss]);
}

/** Scrolls a just-opened popover into view when it opens below the fold. */
export function revealPopover(pop: HTMLElement | null, anchor: HTMLElement | null) {
  if (!pop || !anchor) return;
  const r = pop.getBoundingClientRect();
  if (r.bottom > window.innerHeight - 8) {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollBy({ top: Math.min(r.bottom - window.innerHeight + 16, anchor.getBoundingClientRect().top - 80), behavior: reduce ? 'auto' : 'smooth' });
  }
}
