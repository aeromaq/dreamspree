/* Formatting helpers (PHP prices, dates, ranges), ported from the prototype.
   Dates are ISO strings: YYYY-MM-DD for days and YYYY-MM for months. */

export const fmtPHP = (n: number) => '₱' + Math.round(n).toLocaleString('en-PH');

const asDate = (iso: string) => new Date(iso + 'T00:00:00');

export function fmtDate(iso?: string | null): string {
  if (!iso) return '';
  const d = asDate(iso);
  return isNaN(d.getTime()) ? iso : d.toLocaleDateString('en-PH', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function fmtDateLong(iso?: string | null): string {
  if (!iso) return '';
  const d = asDate(iso);
  return isNaN(d.getTime()) ? iso : d.toLocaleDateString('en-PH', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });
}

const isMonth = (v?: string | null): v is string => /^\d{4}-\d{2}$/.test(v || '');

export function fmtMonth(v?: string | null): string {
  if (!isMonth(v)) return v || '';
  const [y, m] = v.split('-');
  return new Date(+y, +m - 1, 1).toLocaleDateString('en-PH', { month: 'long', year: 'numeric' });
}

export function fmtMonthShort(v?: string | null): string {
  if (!isMonth(v)) return v || '';
  const [y, m] = v.split('-');
  return new Date(+y, +m - 1, 1).toLocaleDateString('en-PH', { month: 'short', year: 'numeric' });
}

/** "Mar 18 – 23, 2027", "Mar 28 – Apr 2, 2027", "Dec 28, 2026 – Jan 2, 2027" */
export function fmtRange(a?: string | null, b?: string | null): string {
  if (!a) return '';
  if (!b) return fmtDate(a);
  const x = asDate(a), y = asDate(b);
  const md: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
  if (x.getFullYear() !== y.getFullYear()) return `${fmtDate(a)} – ${fmtDate(b)}`;
  if (x.getMonth() === y.getMonth()) return `${x.toLocaleDateString('en-PH', md)} – ${y.getDate()}, ${y.getFullYear()}`;
  return `${x.toLocaleDateString('en-PH', md)} – ${y.toLocaleDateString('en-PH', md)}, ${y.getFullYear()}`;
}

export const weekday = (iso: string) => asDate(iso).toLocaleDateString('en-PH', { weekday: 'short' });

export const slug = (s: string) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-');

export const plural = (n: number, word: string, many = word + 's') => `${n} ${n === 1 ? word : many}`;
