'use client';
import Link from 'next/link';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Icon } from '@/components/ui/Icon';
import { motion } from '@/lib/motion';

export interface ToastOptions {
  type?: 'error';
  action?: { label: string; href: string };
  duration?: number;
}
interface ToastItem extends ToastOptions { id: number; msg: string }
type ToastFn = (msg: string, opts?: ToastOptions) => void;

const ToastContext = createContext<ToastFn>(() => {});
export const useToast = () => useContext(ToastContext);

function Toast({ item, onDone }: { item: ToastItem; onDone: (id: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    motion.toastIn(ref.current);
    const t = setTimeout(() => motion.toastOut(ref.current, () => onDone(item.id)), item.duration || 3600);
    return () => clearTimeout(t);
  }, [item, onDone]);
  return (
    <div ref={ref} className={`toast${item.type === 'error' ? ' toast--error' : ''}`}>
      <Icon name={item.type === 'error' ? 'alert' : 'check'} />
      <span>{item.msg}</span>
      {item.action ? <Link href={item.action.href}>{item.action.label}</Link> : null}
    </div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const seq = useRef(0);
  const toast = useCallback<ToastFn>((msg, opts = {}) => {
    seq.current += 1;
    const id = seq.current;
    setItems(list => [...list, { id, msg, ...opts }]);
  }, []);
  const remove = useCallback((id: number) => setItems(list => list.filter(t => t.id !== id)), []);
  const value = useMemo(() => toast, [toast]);
  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {items.map(t => <Toast key={t.id} item={t} onDone={remove} />)}
      </div>
    </ToastContext.Provider>
  );
}
