/* Calendar helpers. Dates are handled at midday UTC so time zones never shift a day.
   "Today" is the business day in Manila, so the server render and the browser agree. */

export const BUSINESS_TZ = 'Asia/Manila';

export function addDays(iso: string, n: number): string {
  if (!iso) return '';
  const d = new Date(iso + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export const daysBetween = (a?: string, b?: string) =>
  a && b ? Math.round((new Date(b + 'T12:00:00Z').getTime() - new Date(a + 'T12:00:00Z').getTime()) / 864e5) : 0;

/** Today's date (YYYY-MM-DD) in Manila. */
export function todayISO(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: BUSINESS_TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

/** The next n months as YYYY-MM values, starting with the current month. */
export function nextMonths(n = 18, today: string = todayISO()): string[] {
  const [y, m] = today.split('-').map(Number);
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(Date.UTC(y, m - 1 + i, 1));
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
  });
}

export const isISODate = (v?: string | null): v is string => /^\d{4}-\d{2}-\d{2}$/.test(v || '');
export const isISOMonth = (v?: string | null): v is string => /^\d{4}-\d{2}$/.test(v || '');
