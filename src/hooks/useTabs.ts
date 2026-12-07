'use client';
/* Accessible tabs (roving tabindex, arrow/Home/End keys). Returns props to spread on
   each tab button and panel; newly shown panels fade in via the motion layer. */
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { motion } from '@/lib/motion';

export function useTabs(ids: readonly string[], opts: { prefix?: string; initial?: number; onChange?: (i: number) => void } = {}) {
  const prefix = opts.prefix ?? '';
  const [active, setActive] = useState(opts.initial ?? 0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const panelRefs = useRef<(HTMLElement | null)[]>([]);
  const changed = useRef(false);
  const { onChange } = opts;

  const activate = useCallback((i: number, focus = false) => {
    changed.current = true;
    setActive(i);
    onChange?.(i);
    if (focus) tabRefs.current[i]?.focus();
  }, [onChange]);

  useEffect(() => { if (changed.current) motion.tabIn(panelRefs.current[active]); }, [active]);

  const onKey = (i: number) => (e: KeyboardEvent) => {
    const n = ids.length;
    let to = i;
    if (e.key === 'ArrowRight') to = (i + 1) % n;
    else if (e.key === 'ArrowLeft') to = (i - 1 + n) % n;
    else if (e.key === 'Home') to = 0;
    else if (e.key === 'End') to = n - 1;
    else return;
    e.preventDefault();
    activate(to, true);
  };

  const tabProps = (i: number) => ({
    role: 'tab' as const,
    id: `${prefix}tab-${ids[i]}`,
    'aria-controls': `${prefix}panel-${ids[i]}`,
    'aria-selected': active === i,
    tabIndex: active === i ? 0 : -1,
    ref: (el: HTMLButtonElement | null) => { tabRefs.current[i] = el; },
    onClick: () => activate(i),
    onKeyDown: onKey(i),
  });
  const panelProps = (i: number) => ({
    role: 'tabpanel' as const,
    id: `${prefix}panel-${ids[i]}`,
    'aria-labelledby': `${prefix}tab-${ids[i]}`,
    hidden: active !== i,
    ref: (el: HTMLElement | null) => { panelRefs.current[i] = el; },
  });
  return { active, activate, tabProps, panelProps };
}
