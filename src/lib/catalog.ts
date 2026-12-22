/* Lookups over the catalogue loaded from the CMS (see src/lib/content.ts). */
import { airports } from '@/data/places';
import { cartCatalog } from '@/data/cart-catalog';
import { siteContent } from '@/lib/content';
import type { BookableDeparture, TravelPackage, VisaOption, VisaStatus } from '@/types';
import { addDays, todayISO } from './dates';

/** Every package is priced; this guards against a missing or zero price in the data. */
export const hasPrice = (p?: TravelPackage | null): p is TravelPackage => !!p && typeof p.priceFrom === 'number' && p.priceFrom > 0;

/** Departures a traveler can still book (not in the past, within validity), each with its return date. */
export const departuresFor = (p: TravelPackage, today: string = todayISO()): BookableDeparture[] =>
  p.departures
    .filter(d => d.date >= today && (!p.validUntil || d.date <= p.validUntil))
    .map(d => ({ ...d, ret: addDays(d.date, p.duration.nights) }));

export const getAirport = (code?: string) => airports.find(a => a.code === code);
/** Older carts stored the service label ("Airport transfer"); newer ones store the id. */
export const getTransport = (v?: string) =>
  cartCatalog.transportServices.find(t => t.id === v || t.label === v || (t.legacy || []).includes(v || '')) || cartCatalog.transportServices[0];
export const getPackage = (id?: string | null) => siteContent().packages.find(p => p.id === id);
export const getDestination = (id?: string | null) => siteContent().destinations.find(d => d.id === id);
/** Visa assistance choices: the published visa types (fees set in the CMS), then "Another country". */
const OTHER_VISA: VisaOption = { id: 'other', name: 'Another country', fee: null, destinationId: '' };
/** Carts saved before each visa had its own page used these ids. */
const OLD_VISA_IDS: Record<string, string> = { japan: 'japan-tourist', korea: 'south-korea-tourist', schengen: 'france-tourist' };
export const visaServices = () => siteContent().visa;
export const visaOptions = (): VisaOption[] => [
  ...visaServices().filter(v => v.kind === 'visa').map(v => ({ id: v.id, name: v.name, fee: v.fee, destinationId: v.destinationId })),
  OTHER_VISA,
];
/** A cart item's visa choice; one that is no longer published reads as "Another country". */
export const getVisaOption = (id?: string | null) => {
  const key = id && OLD_VISA_IDS[id] ? OLD_VISA_IDS[id] : id;
  return visaOptions().find(v => v.id === key) || OTHER_VISA;
};
export const getVisaService = (id?: string | null) => visaServices().find(v => v.id === (id && OLD_VISA_IDS[id] ? OLD_VISA_IDS[id] : id));
export const visaForDestination = (destId?: string | null) => (destId ? visaOptions().find(v => v.destinationId === destId) : undefined);
/** Where to read about the visa for a destination: its visa page, or the list of countries. */
export const visaPathFor = (destId?: string | null) => {
  const v = destId ? visaServices().find(s => s.kind === 'visa' && s.destinationId === destId) : undefined;
  return v?.path || '/visa';
};
export const packagesFor = (destId: string) => siteContent().packages.filter(p => p.destinationId === destId);

/** "Japan, Japan" reads badly: show the country once when destination and country match. */
export const placeLabel = (p: TravelPackage) =>
  p.destination === p.country || p.country.startsWith(p.destination) ? p.country : `${p.destination}, ${p.country}`;

/** Short inclusion tags for cards (derived from the full inclusion list). */
export function keyInclusions(p: TravelPackage): string[] {
  const tags: string[] = [];
  const has = (re: RegExp) => p.inclusions.some(i => re.test(i));
  if (has(/airfare|flights/i)) tags.push('Flights included');
  const n = p.inclusions.map(i => i.match(/(\d+)\s*nights?/i)).find(Boolean);
  if (n) tags.push(`${n[1]} night${n[1] === '1' ? '' : 's'} stay`);
  if (has(/breakfast/i)) tags.push('Daily breakfast');
  if (has(/visa/i)) tags.push('Visa assistance');
  if (has(/transfer/i) && tags.length < 3) tags.push('Transfers');
  if (has(/insurance/i) && tags.length < 3) tags.push('Insurance');
  return tags.slice(0, 3);
}

export const lowestPrice = (destId: string) => {
  const list = packagesFor(destId);
  return list.length ? Math.min(...list.map(p => p.priceFrom)) : 0;
};

export const VISA_BADGE: Record<VisaStatus, { icon: 'passport' | 'check' | 'info' | 'sun'; label: string }> = {
  required: { icon: 'passport', label: 'Visa assisted' },
  'visa-free': { icon: 'check', label: 'Visa-free' },
  check: { icon: 'info', label: 'Entry rules vary' },
  none: { icon: 'sun', label: 'Domestic' },
};
