'use client';
import { useCallback, useState } from 'react';
import { checkValue, type Rule } from '@/lib/validation';
import { motion } from '@/lib/motion';

/** Per-form error state. validate() checks fields in order, then focuses and
    shakes the first invalid one (looked up by its input id). */
export function useFieldErrors<K extends string>(ids: Partial<Record<K, string>>) {
  const [errors, setErrors] = useState<Partial<Record<K, string>>>({});

  const validate = useCallback((values: Partial<Record<K, unknown>>, rules: Partial<Record<K, Rule>>): boolean => {
    const next: Partial<Record<K, string>> = {};
    let first: K | null = null;
    (Object.keys(rules) as K[]).forEach(k => {
      const msg = checkValue(values[k], rules[k]!);
      if (msg) { next[k] = msg; if (!first) first = k; }
    });
    setErrors(next);
    if (first) {
      const id = ids[first as K];
      const el = id ? document.getElementById(id) : null;
      el?.focus();
      motion.shake(el?.closest('.field'));
      return false;
    }
    return true;
  }, [ids]);

  const clear = useCallback((k: K) => setErrors(e => (e[k] ? { ...e, [k]: '' } : e)), []);
  return { errors, validate, clear, setErrors };
}
