'use client';
/* Place combobox: type a 3-letter code, a city or a country and pick from the list.
   Anything typed that is not on the list is kept as written. Suggestions open on
   click, typing or ArrowDown, not on focus alone. */
import { forwardRef, useCallback, useId, useImperativeHandle, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Icon } from '@/components/ui/Icon';
import { motion } from '@/lib/motion';
import { norm, placeText, resolveTyped, searchPlaces, type PlaceResult, type PlaceSource } from '@/lib/places';
import type { IconName } from '@/types';

export interface PlaceHandle {
  /** Shows a message on the field, focuses and shakes it. */
  fail: (msg: string) => void;
  focus: () => void;
}

interface Props {
  source?: PlaceSource;
  value: string;
  onChange: (v: string) => void;
  label?: string;
  placeholder?: string;
  icon?: IconName;
  full?: boolean;
  help?: ReactNode;
}

export const PlaceField = forwardRef<PlaceHandle, Props>(function PlaceField(
  { source = 'places', value, onChange, label = 'Destination', placeholder = 'Search', icon = 'pin', full, help },
  ref,
) {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [text, setText] = useState(() => placeText(source, value));
  const [picked, setPicked] = useState(() => (value ? placeText(source, value) : ''));
  const [lastValue, setLastValue] = useState(value);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [error, setError] = useState('');

  // The parent changed the value (e.g. carried over from another tab): show it
  if (value !== lastValue) {
    setLastValue(value);
    if (value !== text.trim()) { setText(placeText(source, value)); setPicked(value ? placeText(source, value) : ''); }
  }

  const fail = useCallback((msg: string) => {
    setError(msg);
    inputRef.current?.focus();
    motion.shake(rootRef.current);
  }, []);
  useImperativeHandle(ref, () => ({ fail, focus: () => inputRef.current?.focus() }), [fail]);

  // A field already showing its chosen place lists popular choices, not "no match"
  const q = picked && text === picked ? '' : text;
  const results = searchPlaces(source, q);

  const emit = (v: string) => { setLastValue(v); onChange(v); };
  const pick = (r: PlaceResult) => {
    setText(r.label); setPicked(r.label); setError(''); setOpen(false); setActive(-1);
    emit(r.value);
  };
  const show = () => { setOpen(true); setActive(-1); };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape' && open) { e.preventDefault(); e.stopPropagation(); setOpen(false); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) setOpen(true);
      if (!results.length) return;
      const next = e.key === 'ArrowDown' ? (active + 1) % results.length : active <= 0 ? results.length - 1 : active - 1;
      setActive(next);
      requestAnimationFrame(() => listRef.current?.querySelector(`#${CSS.escape(`${id}-o${next}`)}`)?.scrollIntoView({ block: 'nearest' }));
      return;
    }
    if (e.key === 'Enter' && open) {
      const sel = results[active] || (results.length === 1 && norm(text) ? results[0] : null);
      if (sel) { e.preventDefault(); pick(sel); } else setOpen(false);
    }
    if (e.key === 'Tab' && open && results[active]) pick(results[active]);
  };

  const onBlur = () => {
    setTimeout(() => {
      if (rootRef.current?.contains(document.activeElement)) return;
      const r = resolveTyped(source, inputRef.current?.value || '');
      if (r) { setText(r.label); setPicked(r.label); emit(r.value); }
      setOpen(false); setActive(-1);
    }, 120);
  };

  return (
    <div ref={rootRef} className={`field combo${full ? ' field--full' : ''}${error ? ' is-invalid' : ''}`}>
      <label className="field__label" htmlFor={id}>{label}</label>
      <div className="field__control">
        <Icon name={icon} />
        <input ref={inputRef} className="input combo__input" id={id} type="text" role="combobox" aria-autocomplete="list"
          aria-expanded={open} aria-controls={`${id}-list`} aria-activedescendant={open && active >= 0 ? `${id}-o${active}` : undefined}
          aria-invalid={error ? true : undefined} autoComplete="off" spellCheck={false} placeholder={placeholder} value={text}
          onFocus={e => e.target.select()}
          onClick={() => { if (!open) show(); }}
          onChange={e => { setText(e.target.value); setError(''); show(); emit(e.target.value.trim()); }}
          onKeyDown={onKeyDown} onBlur={onBlur} />
        <ul ref={listRef} className="combo__list" id={`${id}-list`} role="listbox" aria-label={`${label} suggestions`} hidden={!open}>
          {!norm(q) && <li className="combo__head" role="presentation">{source === 'airports' ? 'Popular airports' : 'Popular choices'}</li>}
          {results.length ? results.map((r, i) => (
            <li key={r.value} role="option" id={`${id}-o${i}`} className="combo__opt" aria-selected={i === active}
              onMouseDown={e => { e.preventDefault(); pick(r); }}>
              {r.airport ? (
                <><span className="combo__code">{r.airport.code}</span><span className="combo__main"><strong>{r.airport.city}</strong><small>{r.airport.name} · {r.airport.country}</small></span></>
              ) : (
                <><Icon name={source === 'countries' ? 'globe' : 'pin'} /><span className="combo__main"><strong>{r.label}</strong></span></>
              )}
            </li>
          )) : (
            <li className="combo__empty" role="presentation">
              {source === 'airports' ? `No airport matches “${q}”. Keep it as typed and your consultant will check it.` : `Not on our list: we will use “${q}” as typed.`}
            </li>
          )}
        </ul>
      </div>
      {help ? <span className="field__help">{help}</span> : null}
      <span className="field__error" aria-live="polite">{error}</span>
    </div>
  );
});
