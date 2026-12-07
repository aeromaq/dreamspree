'use client';
/* Slide-in panel shared by the mobile menu and the mini cart: animates in and out,
   locks page scroll, traps Tab, closes on Escape and returns focus to the opener. */
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { motion } from '@/lib/motion';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

interface Props {
  open: boolean;
  onClose: () => void;
  className?: string;
  panelClassName?: string;
  id?: string;
  label?: string;
  labelledBy?: string;
  /** Selector of the element to focus once open (defaults to the first focusable). */
  focus?: string;
  /** Element that should get focus back when closed (defaults to whatever had focus). */
  returnFocus?: () => HTMLElement | null;
  children: ReactNode;
}

export function Drawer({ open, onClose, className = '', panelClassName = '', id, label, labelledBy, focus, returnFocus, children }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const last = useRef<HTMLElement | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (open) {
      last.current = document.activeElement as HTMLElement | null;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- visibility follows the animated open/close
      setShown(true);
      document.body.style.overflow = 'hidden';
      requestAnimationFrame(() => {
        const target = (focus && el.querySelector<HTMLElement>(focus)) || el.querySelector<HTMLElement>(FOCUSABLE);
        motion.drawerIn(el, () => target?.focus());
        target?.focus();
      });
    } else if (el.classList.contains('is-open')) {
      motion.drawerOut(el, () => {
        setShown(false);
        document.body.style.overflow = '';
        const back = returnFocus?.() || last.current;
        if (back && document.contains(back)) back.focus();
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- react only to open/close
  }, [open]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') { e.preventDefault(); onClose(); return; }
    if (e.key !== 'Tab' || !root.current) return;
    const f = Array.from(root.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(x => x.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], lastEl = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastEl.focus(); }
    else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); first.focus(); }
  };

  return (
    <div ref={root} id={id} className={`drawer${className ? ' ' + className : ''}${shown || open ? ' is-open' : ''}`} role="dialog" aria-modal="true"
      aria-label={label} aria-labelledby={labelledBy} onKeyDown={onKeyDown}>
      <div className="drawer__backdrop" onClick={onClose} />
      <div className={`drawer__panel${panelClassName ? ' ' + panelClassName : ''}`}>{children}</div>
    </div>
  );
}
