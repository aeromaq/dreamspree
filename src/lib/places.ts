/* Place search for flights (airports), hotels and corporate trips (places) and
   insurance (countries). Free text is allowed: a consultant quotes worldwide. */
import { airports, countries, places } from '@/data/places';
import type { Airport, PlaceOption } from '@/types';
import { getAirport } from './catalog';

export type PlaceSource = 'airports' | 'places' | 'countries';

export const norm = (s: unknown) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const cityOf = (a: Airport) => `${a.city.replace(/ \(.*\)$/, '')}, ${a.country}`;

export const airportCity = (code: string) => { const a = getAirport(code); return a ? cityOf(a) : ''; };

/** What the input shows for a stored value. */
export function placeText(source: PlaceSource, v?: string): string {
  if (source === 'airports') { const a = getAirport(v); return a ? `${a.city} (${a.code})` : v || ''; }
  return v || '';
}

const POPULAR = {
  airports: ['MNL', 'NRT', 'ICN', 'HKG', 'SIN', 'TPE', 'DXB', 'LAX'],
  places: ['Tokyo, Japan', 'Seoul, South Korea', 'Hong Kong, Hong Kong SAR', 'Singapore, Singapore', 'Boracay, Philippines', 'El Nido, Philippines'],
  countries: ['Japan', 'South Korea', 'Schengen area (Europe)', 'United States', 'Singapore', 'Multiple countries'],
};

export type PlaceResult = { value: string; label: string; airport?: Airport };

export function searchPlaces(source: PlaceSource, q: string, limit = 8): PlaceResult[] {
  const n = norm(q);
  if (source === 'airports') {
    const list = !n
      ? POPULAR.airports.map(c => getAirport(c)!).filter(Boolean)
      : airports
          .map(a => {
            const city = norm(a.city), country = norm(a.country), code = a.code.toLowerCase();
            const score = code === n ? 0 : city.startsWith(n) ? 1 : country.startsWith(n) ? 2 : code.startsWith(n) && n.length < 3 ? 3
              : city.includes(n) || norm(a.name).includes(n) ? 4 : country.includes(n) ? 5 : 99;
            return { a, score };
          })
          .filter(x => x.score < 99).sort((x, y) => x.score - y.score).slice(0, limit).map(x => x.a);
    return list.map(a => ({ value: a.code, label: `${a.city} (${a.code})`, airport: a }));
  }
  const list: PlaceOption[] = source === 'countries' ? countries : places;
  if (!n) return POPULAR[source].map(label => ({ value: label, label }));
  return list
    .map(p => { const l = norm(p.label); return { p, score: l.startsWith(n) ? 0 : l.includes(', ' + n) ? 1 : l.includes(n) ? 2 : 99 }; })
    .filter(x => x.score < 99).sort((x, y) => x.score - y.score).slice(0, limit)
    .map(x => ({ value: x.p.label, label: x.p.label }));
}

/** A typed code or an exact name counts as picking it (on blur). */
export function resolveTyped(source: PlaceSource, text: string): PlaceResult | null {
  const n = norm(text);
  if (!n) return null;
  if (source === 'airports') {
    const byCity = airports.filter(x => norm(x.city) === n);
    const a = airports.find(x => x.code.toLowerCase() === n) || (byCity.length === 1 ? byCity[0] : undefined);
    return a ? { value: a.code, label: `${a.city} (${a.code})`, airport: a } : null;
  }
  const list = source === 'countries' ? countries : places;
  const p = list.find(x => norm(x.label) === n || norm(x.label.split(',')[0]) === n);
  return p ? { value: p.label, label: p.label } : null;
}
