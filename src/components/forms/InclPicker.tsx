'use client';
import { forwardRef, useCallback, useImperativeHandle, useRef, useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { cartCatalog } from '@/data/cart-catalog';
import { INCL_MIN, SINGLE, inclCount, inclError, type SingleRoute } from '@/lib/includes';
import { motion } from '@/lib/motion';
import type { FieldHandle } from './types';

interface Props {
  value: string[];
  onChange: (v: string[]) => void;
  legend?: string;
  compact?: boolean;
  /** Called from the "Only need X?" hint with the single service to request instead. */
  onSingle?: (id: string, route: SingleRoute) => void;
}

export const InclPicker = forwardRef<FieldHandle, Props>(function InclPicker(
  { value, onChange, legend = 'What should we include?', compact, onSingle },
  ref,
) {
  const rootRef = useRef<HTMLFieldSetElement>(null);
  const [error, setError] = useState('');
  const n = value.length;
  const one = n === 1 ? SINGLE[value[0]] : undefined;

  const validate = useCallback(() => {
    const msg = inclError(value.length);
    setError(msg);
    if (!msg) return true;
    const root = rootRef.current;
    root?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    root?.querySelector<HTMLInputElement>('input:not(:checked)')?.focus({ preventScroll: true });
    motion.shake(root?.querySelector('.incl-pick__grid'));
    return false;
  }, [value]);
  useImperativeHandle(ref, () => ({ validate }), [validate]);

  const toggle = (id: string, on: boolean) => {
    const next = on ? [...value, id] : value.filter(x => x !== id);
    // Keep the catalogue order so summaries read consistently
    const ordered = cartCatalog.customIncludes.map(x => x.id).filter(x => next.includes(x));
    if (ordered.length >= INCL_MIN) setError('');
    onChange(ordered);
  };

  const cls = ['field', 'field--full', 'incl-pick', compact && 'incl-pick--compact', n >= INCL_MIN && 'is-ok', error && n < INCL_MIN && 'is-invalid'].filter(Boolean).join(' ');
  return (
    <fieldset ref={rootRef} className={cls}>
      <legend className="field__label">{legend}<span className="incl-pick__count" aria-live="polite">{inclCount(n)}</span></legend>
      <div className="incl-pick__grid">
        {cartCatalog.customIncludes.map(x => (
          <label className="incl-chip" key={x.id}>
            <input type="checkbox" name="incl" value={x.id} checked={value.includes(x.id)} onChange={e => toggle(x.id, e.target.checked)} />
            <span><Icon name={x.icon} />{x.label}</span>
          </label>
        ))}
      </div>
      <div className="incl-pick__hint" hidden={!one}>
        {one && (
          <>
            <Icon name="info" /><span>Only need {one.label}? You can request it directly.</span>
            <button type="button" className="btn btn--sm btn--ghost" onClick={() => onSingle?.(value[0], one)}>
              {one.kind ? `Request ${one.label}` : 'Browse tour packages'} <Icon name="arrowRight" className="arrow" />
            </button>
          </>
        )}
      </div>
      <span className="field__error" aria-live="polite">{n < INCL_MIN ? error : ''}</span>
    </fieldset>
  );
});
