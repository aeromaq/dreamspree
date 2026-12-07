'use client';
import { createContext, useCallback, useContext, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import { cartStore, getItems, getServerItems, subscribe } from '@/lib/cart/store';
import { totals as computeTotals } from '@/lib/cart/describe';
import type { CartItem, CartTotals } from '@/lib/cart/types';

interface CartContextValue {
  items: CartItem[];
  count: number;
  totals: CartTotals;
  /** False during server render and hydration (the cart lives in localStorage). */
  hydrated: boolean;
  store: typeof cartStore;
  drawer: { open: boolean; highlightLast: boolean; seq: number };
  openDrawer: (opts?: { highlightLast?: boolean }) => void;
  closeDrawer: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}

const noopSubscribe = () => () => {};

export function CartProvider({ children }: { children: ReactNode }) {
  const items = useSyncExternalStore(subscribe, getItems, getServerItems);
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const [drawer, setDrawer] = useState({ open: false, highlightLast: false, seq: 0 });

  const openDrawer = useCallback((opts: { highlightLast?: boolean } = {}) => {
    setDrawer(d => ({ open: true, highlightLast: !!opts.highlightLast, seq: d.seq + 1 }));
  }, []);
  const closeDrawer = useCallback(() => setDrawer(d => ({ ...d, open: false })), []);

  const value = useMemo<CartContextValue>(() => ({
    items, count: items.length, totals: computeTotals(items), hydrated, store: cartStore, drawer, openDrawer, closeDrawer,
  }), [items, hydrated, drawer, openDrawer, closeDrawer]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
