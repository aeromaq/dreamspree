/* "When" values: exact dates (departure + return), a month, or flexible
   (number of nights, optionally in a month). Stored as strings so cart items
   saved by the static prototype keep reading correctly. */
import { daysBetween } from './dates';
import { fmtDate, fmtMonth, fmtMonthShort, fmtRange } from './format';

export type WhenMode = 'dates' | 'month' | 'flex';

export interface WhenValue {
  when: '' | WhenMode;
  depart: string;
  ret: string;
  month: string;
  nights: string;
  retopen: '' | '1';
}

export const EMPTY_WHEN: WhenValue = { when: '', depart: '', ret: '', month: '', nights: '', retopen: '' };

export const MODE_LABEL: Record<WhenMode, string> = { dates: 'Exact dates', month: 'Month', flex: 'Flexible' };

/** Reads a when value out of any stored object (cart item data or query params). */
export function pickWhen(v: Partial<Record<keyof WhenValue, unknown>> | undefined | null): WhenValue {
  const s = (k: keyof WhenValue) => (v && v[k] != null ? String(v[k]) : '');
  return {
    when: (['dates', 'month', 'flex'].includes(s('when')) ? s('when') : '') as WhenValue['when'],
    depart: s('depart'),
    ret: s('ret'),
    month: s('month'),
    nights: s('nights'),
    retopen: v?.retopen === true || s('retopen') === '1' ? '1' : '',
  };
}

export function whenText(v: Partial<WhenValue> = {}, o: { placeholder?: string; oneWay?: boolean } = {}): string {
  const when = v.when || (v.depart ? 'dates' : v.month ? 'month' : v.nights ? 'flex' : '');
  const n = +(v.nights || 0) || 0;
  if (when === 'dates' && v.depart) return v.ret ? fmtRange(v.depart, v.ret) : `From ${fmtDate(v.depart)}${o.oneWay ? ' · one way' : ' · return open'}`;
  if (when === 'month' && v.month) return fmtMonth(v.month);
  if (when === 'flex' && n) return `${n} night${n === 1 ? '' : 's'} · ${v.month ? fmtMonthShort(v.month) : 'any month'}`;
  return o.placeholder || 'Dates to confirm';
}

/** Raw state of the picker controls. */
export interface WhenState {
  mode: WhenMode;
  depart: string;
  ret: string;
  retOpen: boolean;
  month: string;
  nights: number;
  flexMonth: string;
  /** Set by "Clear": a flexible picker then reads as unset until changed. */
  cleared?: boolean;
}

export function whenStateFrom(v: WhenValue, modes: WhenMode[], defaultNights = 4): WhenState {
  let when = v.when;
  if (!when) when = v.depart ? 'dates' : v.month && modes.includes('month') ? 'month' : v.nights && modes.includes('flex') ? 'flex' : '';
  const mode = when && modes.includes(when) ? when : modes[0];
  return {
    mode,
    depart: when === 'dates' ? v.depart : '',
    ret: when === 'dates' ? v.ret : '',
    retOpen: v.retopen === '1',
    month: when === 'month' ? v.month : '',
    nights: +v.nights || defaultNights,
    flexMonth: when === 'flex' ? v.month : '',
  };
}

/** The stored value for the current control state (the prototype's whenSync). */
export function whenValueOf(s: WhenState, o: { oneWay?: boolean; months?: string[] } = {}): WhenValue {
  const out: WhenValue = { ...EMPTY_WHEN };
  if (s.mode === 'dates') {
    const r = o.oneWay || s.retOpen ? '' : s.ret;
    out.depart = s.depart;
    out.ret = r;
    out.retopen = s.retOpen ? '1' : '';
    out.when = s.depart ? 'dates' : '';
    if (s.depart && r) out.nights = String(daysBetween(s.depart, r));
  } else if (s.mode === 'month') {
    const ok = s.month && (!o.months || o.months.includes(s.month));
    out.month = ok ? s.month : '';
    out.when = ok ? 'month' : '';
  } else if (!s.cleared) {
    out.nights = String(s.nights);
    out.month = s.flexMonth;
    out.when = 'flex';
  }
  return out;
}

export interface WhenValidateOptions {
  requireDepart?: boolean;
  requireRet?: boolean;
  departMsg?: string;
  retMsg?: string;
  departLabel?: string;
  retLabel?: string;
}

/** Returns the field in error and its message, or null when valid. */
export function whenError(s: WhenState, today: string, o: WhenValidateOptions & { oneWay?: boolean; hasMonth?: boolean } = {}):
  { field: 'depart' | 'ret' | 'month'; msg: string } | null {
  if (s.mode === 'dates') {
    const needRet = o.requireRet && !o.oneWay && !s.retOpen;
    if (o.requireDepart && !s.depart) return { field: 'depart', msg: o.departMsg || 'Choose a departure date.' };
    if (s.depart && s.depart < today) return { field: 'depart', msg: 'Choose a date from today onwards.' };
    if (needRet && s.depart && !s.ret) return { field: 'ret', msg: o.retMsg || 'Choose a return date.' };
    if (s.depart && s.ret && s.ret < s.depart && !o.oneWay) return { field: 'ret', msg: `${o.retLabel || 'Return'} date must be after ${o.departLabel || 'departure'}.` };
  }
  if (s.mode === 'month' && o.requireDepart && !o.hasMonth) return { field: 'month', msg: 'Choose a month.' };
  return null;
}
