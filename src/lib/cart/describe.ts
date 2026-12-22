/* How each cart item reads on screen: title, lines, price or "To be quoted".
   Older carts stored destination ids and check-in + nights; both still read correctly. */
import { cartCatalog as C } from '@/data/cart-catalog';
import { getAirport, getDestination, getPackage, getTransport, getVisaOption } from '@/lib/catalog';
import { addDays, daysBetween } from '@/lib/dates';
import { fmtDate, fmtMonth, fmtPHP, fmtRange } from '@/lib/format';
import { paxLabel } from '@/lib/pax';
import { pickWhen, whenText } from '@/lib/when';
import type { CartKind } from '@/types';
import type { CartData, CartDescription, CartItem, CartTotals } from './types';

export const NOUN: Record<CartKind, string> = {
  package: 'traveler', visa: 'applicant', flight: 'passenger', hotel: 'guest',
  transport: 'passenger', cruise: 'guest', insurance: 'traveler', custom: 'traveler',
};

export const isGroup = (d: CartData) => d.group === '1' || d.group === true;
export const paxOf = (d: CartData) => ({ a: Math.max(1, +(d.adults ?? 1) || 1), c: Math.max(0, +(d.children ?? 0) || 0) });

const airportName = (v?: string) => {
  if (!v) return '';
  const a = getAirport(v);
  if (a) return `${a.city.replace(/ \(.*\)$/, '')} (${a.code})`;
  const d = getDestination(v);
  return d ? d.name : v === 'other' ? 'another city' : v;
};
const placeName = (v?: string) => getDestination(v)?.name || v || '';
const hotelDates = (d: CartData) => {
  const inD = d.depart || d.checkin || '';
  const outD = d.ret || (d.checkin && d.nights ? addDays(d.checkin, +d.nights) : '');
  return { inD, outD, n: inD && outD ? daysBetween(inD, outD) : +(d.nights || 0) || 0 };
};
const s = (v: unknown) => (v == null ? '' : String(v));

export function describe(it: CartItem): CartDescription {
  const d = it.d || {};
  const { a, c } = paxOf(d);
  const kind = C.kinds[it.kind];
  const group = isGroup(d);
  const out: CartDescription = {
    kind: it.kind, kindLabel: kind.label, icon: kind.icon, title: '', image: '', href: '', lines: [], price: null,
    note: 'Quoted by your consultant', paxText: paxLabel(a, c, NOUN[it.kind], undefined, group), start: '',
  };
  const when = pickWhen(d);
  const whenLine = (placeholder: string) => whenText(when, { placeholder });

  switch (it.kind) {
    case 'package': {
      const p = getPackage(it.ref)!;
      const date = s(d.date);
      const ret = s(d.ret) || (date ? addDays(date, p.duration.nights) : '');
      const custom = !!d.custom || (!!date && !p.departures.some(x => x.date === date));
      out.title = p.title; out.image = p.images[0]; out.href = `/packages/${p.id}`; out.dest = p.destinationId; out.custom = custom;
      if (custom) { out.kindLabel = 'Custom trip · based on a package'; out.icon = 'sparkles'; }
      const len = custom && date && ret ? `${daysBetween(date, ret) + 1} days, ${daysBetween(date, ret)} nights` : `${p.duration.days} days, ${p.duration.nights} nights`;
      out.lines = [
        ['calendar', date ? `${custom ? 'Your dates: ' : ''}${fmtRange(date, ret)}` : d.month ? `Around ${fmtMonth(s(d.month))}` : 'Departure date to confirm'],
        ['clock', len],
        ['users', out.paxText],
      ];
      if (group) out.note = 'Group rates are quoted by your consultant';
      else if (!custom) {
        out.price = a * p.priceFrom + c * p.priceFrom * p.childRate;
        out.note = `${a} × ${fmtPHP(p.priceFrom)}${c ? ` + ${c} × ${fmtPHP(p.priceFrom * p.childRate)}` : ''}`;
      } else out.note = 'Custom dates are quoted by your consultant';
      out.start = date || (d.month ? d.month + '-01' : '');
      break;
    }
    case 'visa': {
      const v = getVisaOption(s(d.country));
      out.title = v.id === 'other' ? 'Visa assistance: another country' : `${v.name} assistance`; out.dest = v.destinationId || '';
      const t = d.when || d.depart || d.month
        ? `Traveling ${whenLine('')}`.replace('return open', d.retopen ? 'return not decided' : 'return open')
        : 'Travel dates not decided yet';
      out.lines = [['calendar', t], ['users', out.paxText], ['check', 'Document review, application forms and appointment booking']];
      if (v.fee) { out.price = v.fee * (a + c); out.note = `${a + c} × ${fmtPHP(v.fee)} service fee`; }
      out.start = s(d.depart) || (d.month ? d.month + '-01' : '');
      break;
    }
    case 'flight': {
      if (d.legs && d.legs.length) {
        // Multi-city: one quotation for every leg
        const stops = [d.legs[0].origin, ...d.legs.map(l => l.to)].map(v => airportName(v).replace(/ \(.*\)$/, '') || '?');
        out.title = `Flights: ${stops.join(' → ')}`; out.kindLabel = 'Flights · multi-city';
        out.lines = [
          ...d.legs.map((l, i) => ['plane', `${i + 1}. ${airportName(l.origin) || '?'} → ${airportName(l.to) || '?'} · ${l.depart ? fmtDate(l.depart) : 'date to confirm'}`] as CartDescription['lines'][number]),
          ['users', `${out.paxText} · ${d.cabin || 'Economy'}`],
        ];
        out.start = d.legs.map(l => l.depart).filter(Boolean).sort()[0] || '';
        break;
      }
      const oneWay = d.trip === 'oneway';
      out.title = `Flights: ${airportName(s(d.origin) || 'MNL')} to ${airportName(s(d.to)) || 'destination'}`;
      out.dest = getDestination(s(d.to)) ? s(d.to) : '';
      out.lines = [
        ['calendar', d.depart ? (oneWay ? `${fmtDate(d.depart)} · one way` : d.ret ? fmtRange(d.depart, d.ret) : `${fmtDate(d.depart)} · return to confirm`) : 'Dates to confirm'],
        ['users', out.paxText],
        ['plane', `${oneWay ? 'One way' : 'Round trip'} · ${d.cabin || 'Economy'}`],
      ];
      out.start = s(d.depart);
      break;
    }
    case 'hotel': {
      const { inD, outD, n } = hotelDates(d), r = +(d.rooms || 1) || 1;
      out.title = `Hotel in ${placeName(s(d.city || d.dest)) || 'your destination'}`;
      out.dest = getDestination(s(d.dest)) ? s(d.dest) : '';
      out.lines = [
        ['calendar', inD ? (outD ? `${fmtRange(inD, outD)} · ${n} night${n === 1 ? '' : 's'}` : `Check-in ${fmtDate(inD)}`) : 'Dates to confirm'],
        ['bed', `${r} room${r === 1 ? '' : 's'} · ${d.stars && d.stars !== 'Any' ? d.stars : 'any class'}`],
        ['users', out.paxText],
      ];
      out.start = inD;
      break;
    }
    case 'transport': {
      const t = getTransport(s(d.service)), start = s(d.depart || d.date);
      out.title = `${t.label}: ${placeName(s(d.place || d.dest)) || 'your destination'}`;
      out.dest = getDestination(s(d.dest)) ? s(d.dest) : '';
      out.lines = [
        ['calendar', start ? (t.dates === 'range' && d.ret ? `${fmtRange(start, d.ret)} · ${daysBetween(start, d.ret) + 1} days` : fmtDate(start)) : 'Date to confirm'],
        ['users', out.paxText],
      ];
      out.start = start;
      break;
    }
    case 'cruise': {
      out.title = `Cruise: ${d.region || 'Asia & Japan'}`;
      out.lines = [
        ['calendar', d.when || d.month || d.depart ? `Sailing ${whenLine('')}` : 'Sailing dates flexible'],
        ['ship', `${d.cabin || 'Ocean view'} cabin`],
        ['users', out.paxText],
      ];
      out.start = s(d.depart) || (d.month ? d.month + '-01' : '');
      break;
    }
    case 'insurance': {
      out.title = `${d.plan || 'Standard cover'}: ${placeName(s(d.dest)) || 'your trip'}`;
      out.dest = getDestination(s(d.dest)) ? s(d.dest) : '';
      out.lines = [
        ['calendar', d.depart ? (d.ret ? fmtRange(d.depart, d.ret) : `${fmtDate(d.depart)} · return to confirm`) : 'Travel dates to confirm'],
        ['users', out.paxText],
      ];
      out.start = s(d.depart);
      break;
    }
    case 'custom': {
      const inc = ([] as string[]).concat(d.incl || []).map(id => C.customIncludes.find(x => x.id === id)?.label).filter(Boolean) as string[];
      out.title = `Custom trip: ${d.where || 'destination to suggest'}`;
      out.lines = [
        ['calendar', whenLine('Dates to confirm')],
        ['users', out.paxText],
        ['sparkles', inc.length ? `Includes ${inc.slice(0, 3).join(', ')}${inc.length > 3 ? ` and ${inc.length - 3} more` : ''}` : 'Your consultant suggests what to include'],
      ];
      if (d.notes) out.lines.push(['message', d.notes.length > 90 ? d.notes.slice(0, 88) + '…' : d.notes]);
      out.note = 'Designed and quoted by your consultant';
      out.start = s(d.depart) || (d.month ? d.month + '-01' : '');
      break;
    }
  }
  return out;
}

export function totals(list: CartItem[]): CartTotals {
  const items = list.map(describe);
  const priced = items.filter(x => x.price != null);
  return { items, subtotal: priced.reduce((sum, x) => sum + (x.price || 0), 0), pricedCount: priced.length, requestCount: items.length - priced.length };
}
