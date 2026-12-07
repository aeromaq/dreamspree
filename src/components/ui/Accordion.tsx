'use client';
/* Accordion: each item animates its panel height with the motion layer. The panel's
   initial height comes from the first render only; after that GSAP owns it, so React
   never fights the animation. */
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Icon } from '@/components/ui/Icon';
import { motion } from '@/lib/motion';

/** Open/close state for a group of items. `single` keeps at most one open. */
export function useAccordion(count: number, initiallyOpen: number[] = [], single = false) {
  const [open, setOpen] = useState<boolean[]>(() => Array.from({ length: count }, (_, i) => initiallyOpen.includes(i)));
  const toggle = useCallback((i: number) => setOpen(o => o.map((v, j) => (j === i ? !v : single ? false : v))), [single]);
  const setAll = useCallback((v: boolean) => setOpen(o => o.map(() => v)), []);
  return { open, toggle, setAll, allOpen: open.length > 0 && open.every(Boolean) };
}

interface ItemProps {
  id: string;
  open: boolean;
  onToggle: () => void;
  /** Contents of the button: day badge, title, etc. A chevron is appended. */
  head: ReactNode;
  children: ReactNode;
  className?: string;
  heading?: 'h3' | 'h4';
}

export function AccordionItem({ id, open, onToggle, head, children, className = '', heading: H = 'h3' }: ItemProps) {
  const panel = useRef<HTMLDivElement>(null);
  const [initialHeight] = useState(open ? 'auto' : '0px');
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (!panel.current) return;
    if (open) motion.expand(panel.current); else motion.collapse(panel.current);
  }, [open]);
  return (
    <div className={`acc-item${className ? ' ' + className : ''}${open ? ' is-open' : ''}`}>
      <H style={{ margin: 0, fontSize: 'inherit' }}>
        <button type="button" className="acc-btn" aria-expanded={open} aria-controls={id} onClick={onToggle}>
          {head}<Icon name="chevronDown" className="acc-btn__chev" />
        </button>
      </H>
      <div className="acc-panel" id={id} ref={panel} style={{ height: initialHeight }}>
        <div className="acc-panel__inner">{children}</div>
      </div>
    </div>
  );
}
