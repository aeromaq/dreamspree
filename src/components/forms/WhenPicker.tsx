'use client';
/* One control for "when": exact dates, a month, or flexible nights. Each form turns
   on the modes that make sense for it. In a modal it renders inline (no popover
   inside a popover). The parent owns the WhenState; this component owns errors. */
import { forwardRef, useCallback, useId, useImperativeHandle, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Icon } from '@/components/ui/Icon';
import { useToday } from '@/components/providers/TodayProvider';
import { useDismiss } from '@/hooks/useDismiss';
import { nextMonths } from '@/lib/dates';
import { fmtMonth, fmtMonthShort, fmtRange } from '@/lib/format';
import { motion } from '@/lib/motion';
import { MODE_LABEL, whenError, whenText, whenValueOf, type WhenMode, type WhenState, type WhenValidateOptions } from '@/lib/when';
import type { FieldHandle } from './types';

export interface WhenSuggest {
  heading?: string;
  items: { depart: string; ret: string; title: string }[];
  empty?: string;
}

export interface WhenPickerProps {
  state: WhenState;
  onChange: (s: WhenState) => void;
  modes?: WhenMode[];
  label?: string;
  labels?: { depart?: string; ret?: string };
  min?: string;
  max?: string;
  oneWay?: boolean;
  retOptional?: boolean;
  retOpenLabel?: string;
  /** Month chips (defaults to the next 18 months). */
  months?: { value: string; count?: number }[];
  suggest?: WhenSuggest;
  datesHelp?: ReactNode;
  monthHelp?: ReactNode;
  placeholder?: string;
  inline?: boolean;
  /** Nights shown after "Clear" in flexible mode. */
  defaultNights?: number;
  validation?: WhenValidateOptions;
  /** Use a distinct prefix when two pickers share a form. */
  name?: string;
}

export interface WhenHandle extends FieldHandle {
  open: () => void;
}

type Err = { field: 'depart' | 'ret' | 'month'; msg: string } | null;

export const WhenPicker = forwardRef<WhenHandle, WhenPickerProps>(function WhenPicker(props, ref) {
  const {
    state, onChange, modes = ['dates'], label = 'Travel dates', labels, max, oneWay, retOptional, retOpenLabel,
    months: monthList, suggest, datesHelp, monthHelp, placeholder, inline, defaultNights = 4, validation, name,
  } = props;
  const today = useToday();
  const min = props.min || today;
  const id = useId();
  const L = { depart: 'Departure', ret: 'Return', ...(labels || {}) };
  const rootRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const departRef = useRef<HTMLInputElement>(null);
  const retRef = useRef<HTMLInputElement>(null);
  const nightsRef = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const [placement, setPlacement] = useState('');
  const [err, setErr] = useState<Err>(null);
  const months: { value: string; count?: number }[] = monthList || nextMonths(18, today).map(value => ({ value }));
  const value = whenValueOf(state, { oneWay, months: monthList?.map(m => m.value) });

  const update = (patch: Partial<WhenState>) => {
    setErr(null);
    onChange({ ...state, cleared: false, ...patch });
  };

  const close = useCallback((focus?: boolean) => { setOpen(false); if (focus) btnRef.current?.focus(); }, []);
  useDismiss(rootRef, open && !inline, close);

  const openPop = useCallback(() => {
    if (inline) return;
    setPlacement('');
    setOpen(true);
  }, [inline]);

  // Position the popover once it is visible: flip right/up when it would overflow
  useLayoutEffect(() => {
    if (!open || inline) return;
    const pop = popRef.current, btn = btnRef.current;
    if (!pop || !btn) return;
    const r = pop.getBoundingClientRect();
    const cls: string[] = [];
    if (r.right > window.innerWidth - 8) cls.push('when__pop--right');
    const inModal = !!btn.closest('.modal');
    if (inModal && r.bottom > window.innerHeight - 8 && btn.getBoundingClientRect().top > r.height + 16) cls.push('when__pop--up');
    else if (!inModal && r.bottom > window.innerHeight - 8) {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollBy({ top: Math.min(r.bottom - window.innerHeight + 16, btn.getBoundingClientRect().top - 80), behavior: reduce ? 'auto' : 'smooth' });
    }
    // Placement depends on measured layout
    setPlacement(cls.join(' '));
    const first = pop.querySelector<HTMLElement>('input[type="radio"]:checked') || pop.querySelector<HTMLElement>('input, button');
    first?.focus({ preventScroll: true });
  }, [open, inline]);

  const validate = useCallback((): boolean => {
    const e = whenError(state, today, { ...validation, oneWay, hasMonth: !!value.month });
    setErr(e);
    if (!e) return true;
    openPop();
    requestAnimationFrame(() => {
      const target = e.field === 'depart' ? departRef.current : e.field === 'ret' ? retRef.current : rootRef.current?.querySelector<HTMLElement>('.when__month');
      target?.focus();
      motion.shake(target?.closest('.field') || rootRef.current);
    });
    return false;
  }, [state, today, validation, oneWay, value.month, openPop]);
  useImperativeHandle(ref, () => ({ validate, open: openPop }), [validate, openPop]);

  const setMode = (mode: WhenMode) => {
    update({ mode });
    requestAnimationFrame(() => motion.tabIn(rootRef.current?.querySelector(`[data-when-panel="${mode}"]`)));
  };

  const onDepart = (d: string) => {
    const patch: Partial<WhenState> = { depart: d };
    if (d && state.ret && state.ret < d) patch.ret = '';
    update(patch);
    if (d && !(patch.ret ?? state.ret) && !oneWay && !state.retOpen) requestAnimationFrame(() => retRef.current?.focus());
  };

  const clear = () => {
    update({ mode: modes[0], depart: '', ret: '', retOpen: false, month: '', flexMonth: '', nights: defaultNights, cleared: true });
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && open && !inline) { e.stopPropagation(); e.preventDefault(); close(true); }
  };

  const fieldErr = (f: 'depart' | 'ret') => (err?.field === f ? err.msg : '');
  const retHidden = oneWay || state.retOpen;

  const pop = (
    <>
      {modes.length > 1 && (
        <div className="seg seg--when" role="radiogroup" aria-label="How do you want to set dates?">
          {modes.map(m => (
            <label className="seg__opt" key={m}>
              <input type="radio" name={`_mode-${name || id}`} value={m} checked={state.mode === m} onChange={() => setMode(m)} />
              <span>{MODE_LABEL[m]}</span>
            </label>
          ))}
        </div>
      )}
      {modes.includes('dates') && (
        <div className="when__panel" data-when-panel="dates" hidden={state.mode !== 'dates'}>
          <div>
            {suggest && suggest.items.length ? (
              <div className="when__suggest">
                <span className="when__sub">{suggest.heading || 'Scheduled departures'}</span>
                <ul>
                  {suggest.items.map(d => (
                    <li key={d.depart + d.ret}>
                      <button type="button" className="when__dep" aria-pressed={state.depart === d.depart && value.ret === d.ret}
                        onClick={() => { update({ depart: d.depart, ret: d.ret, retOpen: false }); close(true); }}>
                        <strong>{fmtRange(d.depart, d.ret)}</strong><span>{d.title}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : suggest?.empty ? <p className="when__help when__help--muted">{suggest.empty}</p> : null}
          </div>
          <div className="when__dates">
            <div className={`field${fieldErr('depart') ? ' is-invalid' : ''}`}>
              <label className="field__label" htmlFor={`${id}-d`}>{L.depart}</label>
              <input ref={departRef} className="input" type="date" id={`${id}-d`} min={min} max={max} value={state.depart}
                aria-invalid={fieldErr('depart') ? true : undefined} onChange={e => onDepart(e.target.value)} />
              <span className="field__error" aria-live="polite">{fieldErr('depart')}</span>
            </div>
            <div className={`field${fieldErr('ret') ? ' is-invalid' : ''}`} hidden={retHidden}>
              <label className="field__label" htmlFor={`${id}-r`}>{L.ret}</label>
              <input ref={retRef} className="input" type="date" id={`${id}-r`} min={state.depart || min} value={state.ret}
                aria-invalid={fieldErr('ret') ? true : undefined} onChange={e => update({ ret: e.target.value })} />
              <span className="field__error" aria-live="polite">{fieldErr('ret')}</span>
            </div>
          </div>
          {retOptional && (
            <label className="checkbox when__open">
              <input type="checkbox" checked={state.retOpen} onChange={e => update({ retOpen: e.target.checked, ...(e.target.checked ? { ret: '' } : {}) })} />
              <span>{retOpenLabel || 'Return date not decided yet'}</span>
            </label>
          )}
          {datesHelp ? <p className="when__help">{datesHelp}</p> : null}
        </div>
      )}
      {modes.includes('month') && (
        <div className="when__panel" data-when-panel="month" hidden={state.mode !== 'month'}>
          <div className="when__months">
            {months.length ? months.map(m => (
              <button type="button" key={m.value} className="when__month" aria-pressed={state.mode === 'month' && value.month === m.value}
                onClick={() => { const on = value.month !== m.value; update({ month: on ? m.value : '' }); if (on) close(true); }}>
                <strong>{fmtMonthShort(m.value)}</strong>
                {m.count ? <small>{m.count} departure{m.count === 1 ? '' : 's'}</small> : null}
              </button>
            )) : <p className="when__help">No scheduled departures for this choice yet. Pick exact dates or try a custom trip.</p>}
          </div>
          {monthHelp ? <p className="when__help">{monthHelp}</p> : null}
        </div>
      )}
      {modes.includes('flex') && (
        <div className="when__panel" data-when-panel="flex" hidden={state.mode !== 'flex'}>
          <div className="counter-row">
            <div><strong>Trip length</strong><span>Nights away</span></div>
            <div className="counter">
              <button type="button" className="counter__btn" aria-label="Fewer nights" disabled={state.nights <= 1}
                onClick={() => { update({ nights: Math.max(1, state.nights - 1) }); motion.pop(nightsRef.current); }}><Icon name="minus" /></button>
              <span className="counter__val" aria-live="polite" ref={nightsRef}>{state.nights}</span>
              <button type="button" className="counter__btn" aria-label="More nights" disabled={state.nights >= 30}
                onClick={() => { update({ nights: Math.min(30, state.nights + 1) }); motion.pop(nightsRef.current); }}><Icon name="plus" /></button>
            </div>
          </div>
          <div className="field">
            <label className="field__label" htmlFor={`${id}-fm`}>Around</label>
            <select className="select" id={`${id}-fm`} value={state.flexMonth} onChange={e => update({ flexMonth: e.target.value })}>
              <option value="">Any month</option>
              {nextMonths(18, today).map(m => <option key={m} value={m}>{fmtMonth(m)}</option>)}
            </select>
          </div>
          <p className="when__help">Your consultant suggests the best dates for the trip length.</p>
        </div>
      )}
      {!inline && (
        <div className="when__foot">
          <button type="button" className="btn btn--link btn--sm" onClick={clear}>Clear</button>
          <button type="button" className="btn btn--sm btn--dark" onClick={() => { if (validate()) close(true); }}>Done</button>
        </div>
      )}
    </>
  );

  return (
    <div ref={rootRef} className={`field when${inline ? ' when--inline field--full' : ''}${err ? ' is-invalid' : ''}`} onKeyDown={onKeyDown}>
      {inline ? <span className="field__label">{label}</span> : (
        <>
          <span className="field__label" id={`${id}-l`}>{label}</span>
          <button ref={btnRef} type="button" className="pax__btn when__btn" id={`${id}-b`} aria-haspopup="true" aria-expanded={open}
            aria-controls={`${id}-p`} aria-labelledby={`${id}-l ${id}-b`} onClick={() => (open ? close() : openPop())}>
            <Icon name="calendar" /><span>{whenText(value, { placeholder, oneWay })}</span><Icon name="chevronDown" className="pax__chev" />
          </button>
        </>
      )}
      <div ref={popRef} className={`when__pop${placement ? ' ' + placement : ''}`} id={`${id}-p`} hidden={!inline && !open}>{pop}</div>
      <span className="field__error when__error" aria-live="polite">{err?.msg || ''}</span>
    </div>
  );
});
