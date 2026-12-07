'use client';
/* Package departures. Every scheduled departure shows as a date range (departure +
   nights). "Another date" opens departure and return fields and turns the booking
   into a custom trip. */
import { forwardRef, useCallback, useImperativeHandle, useRef, useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { useToday } from '@/components/providers/TodayProvider';
import { departuresFor } from '@/lib/catalog';
import { addDays } from '@/lib/dates';
import { fmtDate, fmtRange, weekday } from '@/lib/format';
import { motion } from '@/lib/motion';
import type { TravelPackage } from '@/types';
import type { FieldHandle } from './types';

/** choice is a scheduled departure date or "custom". */
export interface DepartureValue { choice: string; depart: string; ret: string }
export interface DepartureSelection { date: string; ret: string; custom: boolean }

export function initialDeparture(p: TravelPackage, sel: { date?: string; ret?: string; custom?: boolean }, today: string): DepartureValue {
  const deps = departuresFor(p, today);
  const custom = !!sel.custom || (!!sel.date && !deps.some(d => d.date === sel.date)) || !deps.length;
  return custom
    ? { choice: 'custom', depart: sel.date || '', ret: sel.ret || '' }
    : { choice: sel.date || deps[0].date, depart: '', ret: '' };
}

export function readDeparture(p: TravelPackage, v: DepartureValue): DepartureSelection {
  if (v.choice === 'custom') return { date: v.depart, ret: v.ret, custom: true };
  return { date: v.choice, ret: addDays(v.choice, p.duration.nights), custom: false };
}

interface Props {
  pkg: TravelPackage;
  value: DepartureValue;
  onChange: (v: DepartureValue) => void;
  legend?: string;
  name?: string;
}

export const DepartureList = forwardRef<FieldHandle, Props>(function DepartureList(
  { pkg: p, value, onChange, legend = 'Departure date', name = 'dep' },
  ref,
) {
  const today = useToday();
  const deps = departuresFor(p, today);
  const dur = `${p.duration.days} days, ${p.duration.nights} nights`;
  const customRef = useRef<HTMLDivElement>(null);
  const departRef = useRef<HTMLInputElement>(null);
  const retRef = useRef<HTMLInputElement>(null);
  const [err, setErr] = useState<{ field: 'depart' | 'ret'; msg: string } | null>(null);
  const isCustom = value.choice === 'custom';

  const validate = useCallback(() => {
    const v = readDeparture(p, value);
    if (!v.custom) { setErr(null); return true; }
    let e: { field: 'depart' | 'ret'; msg: string } | null = null;
    if (!v.date) e = { field: 'depart', msg: 'Choose your departure date.' };
    else if (v.date < today) e = { field: 'depart', msg: 'Choose a date from today onwards.' };
    else if (p.validUntil && v.date > p.validUntil) e = { field: 'depart', msg: `This package is valid for departures until ${fmtDate(p.validUntil)}.` };
    else if (!v.ret) e = { field: 'ret', msg: 'Choose your return date.' };
    else if (v.ret <= v.date) e = { field: 'ret', msg: 'Return date must be after departure.' };
    setErr(e);
    if (!e) return true;
    const input = e.field === 'depart' ? departRef.current : retRef.current;
    input?.focus();
    motion.shake(input?.closest('.field'));
    return false;
  }, [p, value, today]);
  useImperativeHandle(ref, () => ({ validate }), [validate]);

  const choose = (choice: string) => {
    setErr(null);
    onChange({ ...value, choice });
    if (choice === 'custom') requestAnimationFrame(() => { motion.tabIn(customRef.current); departRef.current?.focus(); });
  };
  const onDepart = (d: string) => {
    setErr(null);
    // Return defaults to the package length; the traveler can still change it
    const ret = d && (!value.ret || value.ret <= d) ? addDays(d, p.duration.nights) : value.ret;
    onChange({ ...value, depart: d, ret });
  };
  const msg = (f: 'depart' | 'ret') => (err?.field === f ? err.msg : '');

  return (
    <fieldset className="dep-list">
      <legend className="field__label">{legend}</legend>
      <div className="dep-list__opts">
        {deps.map(d => (
          <label className="dep-opt" key={d.date}>
            <input type="radio" name={name} value={d.date} checked={value.choice === d.date} onChange={() => choose(d.date)} />
            <span className="dep-opt__radio" aria-hidden="true" />
            <span className="dep-opt__body"><strong>{fmtRange(d.date, d.ret)}</strong><small>{weekday(d.date)} to {weekday(d.ret)} · {dur}</small></span>
            <span className="dep-opt__note">{d.note}</span>
          </label>
        ))}
        <label className="dep-opt dep-opt--custom">
          <input type="radio" name={name} value="custom" checked={isCustom} onChange={() => choose('custom')} />
          <span className="dep-opt__radio" aria-hidden="true" />
          <span className="dep-opt__body"><strong>Another date</strong><small>Pick your own departure and return</small></span>
          <span className="dep-opt__note dep-opt__note--custom"><Icon name="sparkles" />Custom trip</span>
        </label>
      </div>
      <div className="dep-custom" ref={customRef} hidden={!isCustom}>
        <div className="dep-custom__fields">
          <div className={`field${msg('depart') ? ' is-invalid' : ''}`}>
            <label className="field__label" htmlFor={`${name}-d`}>Departure</label>
            <input ref={departRef} className="input" type="date" id={`${name}-d`} min={today} max={p.validUntil || undefined}
              value={value.depart} aria-invalid={msg('depart') ? true : undefined} onChange={e => onDepart(e.target.value)} />
            <span className="field__error" aria-live="polite">{msg('depart')}</span>
          </div>
          <div className={`field${msg('ret') ? ' is-invalid' : ''}`}>
            <label className="field__label" htmlFor={`${name}-r`}>Return</label>
            <input ref={retRef} className="input" type="date" id={`${name}-r`} min={value.depart || today} value={value.ret}
              aria-invalid={msg('ret') ? true : undefined} onChange={e => { setErr(null); onChange({ ...value, ret: e.target.value }); }} />
            <span className="field__error" aria-live="polite">{msg('ret')}</span>
          </div>
        </div>
        <p className="dep-custom__note"><Icon name="sparkles" /><span>Your own dates make this a <strong>custom trip</strong>. Your consultant checks flights and hotels for those dates and quotes the price.</span></p>
      </div>
      {p.validUntil ? <p className="dep-valid"><Icon name="clock" /><span>Valid for departures until <strong>{fmtDate(p.validUntil)}</strong> (sample)</span></p> : null}
    </fieldset>
  );
});
