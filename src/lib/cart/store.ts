/* Travel Cart store: a list of items in this browser's localStorage, shared across
   tabs. Nothing is reserved, transmitted or charged. Framework-agnostic so React
   reads it through useSyncExternalStore. */
import { cartCatalog } from '@/data/cart-catalog';
import { getPackage } from '@/lib/catalog';
import type { CartKind } from '@/types';
import type { CartData, CartItem } from './types';

export const CART_KEY = 'dreamspree.cart.v1';
const OLD_KEY = 'dreamspree.saved.v1';
const EMPTY: CartItem[] = [];

let memory: CartItem[] | null = null; // fallback when storage is blocked
let cache: { raw: string | null; list: CartItem[] } | null = null;
const listeners = new Set<() => void>();

export const uid = () => 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const valid = (it: CartItem) => !!it && !!cartCatalog.kinds[it.kind] && (it.kind !== 'package' || !!getPackage(it.ref));

function readRaw(): string | null {
  try { return localStorage.getItem(CART_KEY); } catch { return null; }
}

/** One-time move of packages saved in the old Trip Builder into the cart. */
function migrate() {
  try {
    if (localStorage.getItem(CART_KEY)) return;
    const old = JSON.parse(localStorage.getItem(OLD_KEY) || '[]') as { id: string; date?: string; adults?: number; children?: number; savedAt?: number }[];
    if (old.length) {
      localStorage.setItem(CART_KEY, JSON.stringify(old.filter(s => getPackage(s.id)).map(s => ({
        uid: uid(), kind: 'package', ref: s.id, d: { date: s.date || '', adults: s.adults || 2, children: s.children || 0 }, addedAt: s.savedAt || Date.now(),
      }))));
    }
    localStorage.removeItem(OLD_KEY);
  } catch { /* storage unavailable */ }
}

let migrated = false;
/** Valid items, stable between calls until the stored value changes. */
export function getItems(): CartItem[] {
  if (typeof window === 'undefined') return EMPTY;
  if (!migrated) { migrated = true; migrate(); }
  if (memory) return memory;
  const raw = readRaw();
  if (cache && cache.raw === raw) return cache.list;
  let list: CartItem[] = [];
  try { list = (JSON.parse(raw || '[]') as CartItem[]).filter(valid); } catch { list = []; }
  cache = { raw, list };
  return list;
}
export const getServerItems = () => EMPTY;

function emit() { listeners.forEach(l => l()); }
function save(list: CartItem[]) {
  memory = null;
  try { localStorage.setItem(CART_KEY, JSON.stringify(list)); } catch { memory = list; }
  emit();
}

export function subscribe(cb: () => void): () => void {
  listeners.add(cb);
  // Another tab changed the cart
  const onStorage = (e: StorageEvent) => { if (e.key === CART_KEY || e.key === null) cb(); };
  window.addEventListener('storage', onStorage);
  return () => { listeners.delete(cb); window.removeEventListener('storage', onStorage); };
}

export const cartStore = {
  list: getItems,
  get: (id: string) => getItems().find(i => i.uid === id),
  findPackage: (ref: string) => getItems().find(i => i.kind === 'package' && i.ref === ref),
  add(kind: CartKind, d: CartData = {}, ref = ''): string {
    const item: CartItem = { uid: uid(), kind, ref, d, addedAt: Date.now() };
    save([...getItems(), item]);
    return item.uid;
  },
  /** Merge a patch into an item's details. */
  update(id: string, patch: CartData) { save(getItems().map(i => (i.uid === id ? { ...i, d: { ...i.d, ...patch } } : i))); },
  /** Replace an item's details (edits), dropping fields the new form no longer sets. */
  replace(id: string, d: CartData) { save(getItems().map(i => (i.uid === id ? { ...i, d } : i))); },
  remove(id: string) { save(getItems().filter(i => i.uid !== id)); },
  clear() { save([]); },
};
