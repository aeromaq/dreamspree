'use client';
/* Single modal dialog shared by the whole site, with focus management: focus moves
   in on open, Tab is trapped, Escape closes (except inside a select or date field),
   and focus returns to whatever opened it. A half-filled form is protected from an
   accidental backdrop click. */
import { usePathname } from 'next/navigation';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Icon } from '@/components/ui/Icon';
import { motion } from '@/lib/motion';
import { useToast } from './ToastProvider';

export interface ModalOptions {
  title?: string;
  subtitle?: string;
  large?: boolean;
  /** CSS selector of the element to focus inside the body. */
  focus?: string;
}
interface ModalState extends ModalOptions { content: ReactNode; seq: number }

interface ModalApi {
  open: (content: ReactNode, opts?: ModalOptions) => void;
  close: () => void;
  setTitle: (t: string) => void;
  isOpen: () => boolean;
}

const ModalContext = createContext<ModalApi | null>(null);
const ModalHostContext = createContext<ReactNode>(null);

/** Renders the dialog. Placed inside the other providers so dialog content can use them. */
export function ModalHost() {
  return <>{useContext(ModalHostContext)}</>;
}
export function useModal(): ModalApi {
  const ctx = useContext(ModalContext);
  if (!ctx) throw new Error('useModal must be used inside ModalProvider');
  return ctx;
}

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function ModalProvider({ children }: { children: ReactNode }) {
  const toast = useToast();
  const pathname = usePathname();
  const [state, setState] = useState<ModalState | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const openRef = useRef(false);
  const dirty = useRef(false);
  const closing = useRef(false);
  const seq = useRef(0);

  const open = useCallback((content: ReactNode, opts: ModalOptions = {}) => {
    // Swapping one form for another keeps focus returning to what opened the first
    if (!openRef.current) lastFocus.current = document.activeElement as HTMLElement | null;
    openRef.current = true;
    closing.current = false;
    dirty.current = false;
    seq.current += 1;
    setState({ content, ...opts, seq: seq.current });
    setIsOpen(true);
  }, []);

  const finish = useCallback((restore = true) => {
    openRef.current = false;
    closing.current = false;
    setIsOpen(false);
    setState(null);
    document.body.style.overflow = '';
    if (restore) lastFocus.current?.focus?.();
  }, []);

  const close = useCallback(() => {
    if (!openRef.current || closing.current) return;
    closing.current = true;
    if (rootRef.current && dialogRef.current) motion.modalOut(rootRef.current, dialogRef.current, () => finish());
    else finish();
  }, [finish]);

  const setTitle = useCallback((t: string) => setState(s => (s ? { ...s, title: t } : s)), []);
  const api = useMemo<ModalApi>(() => ({ open, close, setTitle, isOpen: () => openRef.current }), [open, close, setTitle]);

  // Animate in and move focus whenever new content opens
  const openSeq = state?.seq;
  useEffect(() => {
    if (!openSeq || !rootRef.current || !dialogRef.current) return;
    document.body.style.overflow = 'hidden';
    const body = bodyRef.current;
    // New content always opens at its top
    if (body) body.scrollTop = 0;
    const sel = state?.focus;
    const chosen = sel ? body?.querySelector<HTMLElement>(sel) : null;
    // Focus the first control only if it is on screen without scrolling. In an article
    // it is far down (a related package, "Ask a consultant"), and focusing it would
    // scroll the dialog past the start; focus the dialog instead, so the title is read first.
    const first = body?.querySelector<HTMLElement>(FOCUSABLE);
    const firstInView = !!first && !!body && first.getBoundingClientRect().bottom <= body.getBoundingClientRect().bottom;
    const target = chosen || (firstInView ? first : null) || dialogRef.current;
    // A field the caller asked for may scroll into view; anything else must not move the dialog
    const focus = () => target?.focus({ preventScroll: !chosen });
    motion.modalIn(rootRef.current, dialogRef.current, focus);
    focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once per opened content
  }, [openSeq]);

  // Navigating to another page closes the dialog
  useEffect(() => {
    if (openRef.current) finish(false);
  }, [pathname, finish]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      // Escape inside a dropdown or date picker should only dismiss that picker
      const t = e.target as HTMLElement;
      if (t.matches?.('select, input[type="date"], input[type="month"]')) return;
      e.preventDefault();
      close();
      return;
    }
    if (e.key === 'Tab' && rootRef.current) {
      const f = Array.from(rootRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(el => el.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  };

  const onBackdrop = () => {
    // An accidental backdrop click must not throw away a half-completed form
    if (dirty.current && bodyRef.current?.querySelector('form')) {
      motion.shake(dialogRef.current);
      toast('Use Close or Cancel to discard your enquiry.', { duration: 2400 });
      return;
    }
    close();
  };

  const host = (
      <div ref={rootRef} className={`modal${isOpen ? ' is-open' : ''}`} id="ds-modal" role="dialog" aria-modal="true"
        aria-labelledby="ds-modal-title" onKeyDown={onKeyDown} hidden={!isOpen}
        onInput={e => { if ((e.target as HTMLElement).closest('form')) dirty.current = true; }}
        onChange={e => { if ((e.target as HTMLElement).closest('form')) dirty.current = true; }}>
        <div className="modal__backdrop" onClick={onBackdrop} />
        <div ref={dialogRef} className={`modal__dialog${state?.large ? ' modal__dialog--lg' : ''}`} tabIndex={-1}>
          <div className="modal__head">
            <div>
              <h2 id="ds-modal-title">{state?.title || ''}</h2>
              <p hidden={!state?.subtitle}>{state?.subtitle || ''}</p>
            </div>
            <button type="button" className="icon-btn modal__close" aria-label="Close dialog" onClick={close}><Icon name="x" /></button>
          </div>
          <div className="modal__body" ref={bodyRef}>
            {state ? <div key={state.seq}>{state.content}</div> : null}
          </div>
        </div>
      </div>
  );

  return (
    <ModalContext.Provider value={api}>
      <ModalHostContext.Provider value={host}>{children}</ModalHostContext.Provider>
    </ModalContext.Provider>
  );
}
