'use client';
/* Back / Forward (and reload) return to where you were on that page.
   The browser's own restoration runs the moment the history entry changes, while the
   previous page is still on screen and too short to scroll that far, and the scroll
   animations' layout refresh then cancels it, so returning to the homepage from a
   destination landed at the top. Instead, remember the position of each history
   entry and put it back once the page is tall enough, unless the reader scrolls
   first. */
import { useEffect } from 'react';

const KEY = '__dsScrollKey';
const STORE = 'ds:scroll-positions';
const MAX_ENTRIES = 50;
const RESTORE_FOR_MS = 1200;

type Positions = Record<string, number>;

function readStore(): Positions {
  try {
    return JSON.parse(sessionStorage.getItem(STORE) || '{}') as Positions;
  } catch {
    return {};
  }
}

function writeStore(positions: Positions) {
  try {
    const keys = Object.keys(positions);
    for (const k of keys.slice(0, Math.max(0, keys.length - MAX_ENTRIES))) delete positions[k];
    sessionStorage.setItem(STORE, JSON.stringify(positions));
  } catch {
    /* storage unavailable: positions are kept for this tab's session only */
  }
}

/** The id of the current history entry, giving it one if it has none yet. */
function entryKey(): string {
  const state = (history.state ?? {}) as Record<string, unknown>;
  const existing = state[KEY];
  if (typeof existing === 'string') return existing;
  const key = Math.random().toString(36).slice(2, 10);
  history.replaceState({ ...state, [KEY]: key }, '');
  return key;
}

export function ScrollRestore() {
  useEffect(() => {
    if (!('scrollRestoration' in history)) return;
    const previous = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    const positions = readStore();
    let restoring = 0;

    const stopRestoring = () => { cancelAnimationFrame(restoring); restoring = 0; };

    const restore = (target: number) => {
      stopRestoring();
      const until = performance.now() + RESTORE_FOR_MS;
      const step = () => {
        const max = document.documentElement.scrollHeight - innerHeight;
        if (max >= target - 1 && Math.abs(scrollY - target) > 1) window.scrollTo({ top: target, behavior: 'instant' });
        restoring = performance.now() < until ? requestAnimationFrame(step) : 0;
      };
      restoring = requestAnimationFrame(step);
    };

    const onScroll = () => {
      if (!restoring) positions[entryKey()] = Math.round(scrollY);
    };
    const onPopState = () => {
      // An entry without a saved position (such as a new #section jump, which the
      // browser also reports here) is left to the browser
      const key = (history.state as Record<string, unknown> | null)?.[KEY];
      if (typeof key === 'string' && key in positions) restore(positions[key]);
      else stopRestoring();
    };
    const save = () => writeStore(positions);
    // The reader taking over (wheel, pointer, keys) ends a restore in progress
    const interrupt = () => { if (restoring) { stopRestoring(); onScroll(); } };

    // A reload or a return from another site: restore this entry if it has a position
    const current = (history.state as Record<string, unknown> | null)?.[KEY];
    if (typeof current === 'string' && positions[current]) restore(positions[current]);

    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('popstate', onPopState);
    addEventListener('pagehide', save);
    addEventListener('wheel', interrupt, { passive: true });
    addEventListener('pointerdown', interrupt, { passive: true });
    addEventListener('keydown', interrupt);
    return () => {
      stopRestoring();
      save();
      history.scrollRestoration = previous;
      removeEventListener('scroll', onScroll);
      removeEventListener('popstate', onPopState);
      removeEventListener('pagehide', save);
      removeEventListener('wheel', interrupt);
      removeEventListener('pointerdown', interrupt);
      removeEventListener('keydown', interrupt);
    };
  }, []);
  return null;
}
