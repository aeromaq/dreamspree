/* Travelers: counters go up to 12 people. Larger parties (13 to 100) switch to a
   group booking with a single number, a dedicated coordinator and group rates. */
export const PAX_MAX = 12;
export const GROUP_MIN = 13;
export const GROUP_MAX = 100;

export interface Pax {
  adults: number;
  children: number;
  /** Present only for pickers that ask for rooms (hotels). */
  rooms?: number;
  group: boolean;
}

export function paxLabel(a: number, c: number, noun = 'traveler', rooms?: number, group?: boolean): string {
  const r = rooms ? ` · ${rooms} room${rooms === 1 ? '' : 's'}` : '';
  if (group) return `Group of ${a} ${noun}s${r}`;
  if (noun !== 'traveler') {
    const n = a + c;
    return `${n} ${noun}${n === 1 ? '' : 's'}${r}`;
  }
  return `${a} adult${a === 1 ? '' : 's'}${c ? `, ${c} child${c === 1 ? '' : 'ren'}` : ''}${r}`;
}

/** Normalises stored or query-string values into a valid Pax. */
export function toPax(v: { adults?: unknown; children?: unknown; rooms?: unknown; group?: unknown }, withRooms = false): Pax {
  let a = Number(v.adults ?? 2);
  let c = Number(v.children ?? 0);
  if (!Number.isFinite(a)) a = 2;
  if (!Number.isFinite(c)) c = 0;
  const group = v.group === true || v.group === '1' || a + c > PAX_MAX;
  if (group) {
    a = Math.min(GROUP_MAX, Math.max(GROUP_MIN, a + c));
    c = 0;
  } else {
    a = Math.max(1, Math.round(a));
    c = Math.max(0, Math.round(c));
  }
  const pax: Pax = { adults: a, children: c, group };
  if (withRooms) pax.rooms = Math.min(50, Math.max(1, Number(v.rooms) || 1));
  return pax;
}

export const groupSizeValid = (n: number) => Number.isInteger(n) && n >= GROUP_MIN && n <= GROUP_MAX;

/** Stored shape inside cart items and query strings (strings, like the prototype's form data). */
export const paxToData = (p: Pax) => ({
  adults: p.adults,
  children: p.children,
  ...(p.rooms !== undefined ? { rooms: p.rooms } : {}),
  group: p.group ? '1' : '',
});
