/* The countries and services on /visa, grouped for the directory and matched for the
   destination search. Everything comes from the CMS; only the extra search words
   people use for a country ("usa", "dubai") are kept here. */
import type { VisaService } from '@/types';

export interface VisaCountry {
  slug: string; title: string; path: string; region: string; regionLabel: string; services: VisaService[];
}

/** Lower case without accents, so "Curaçao" matches "curacao". Keeps the length of Latin text. */
export const fold = (s: string) => s.normalize('NFC').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Names people also search by. */
const ALSO: Record<string, string> = {
  'south-korea': 'korea seoul', 'united-states': 'usa america us', 'united-kingdom': 'uk england britain london',
  'united-arab-emirates': 'uae dubai abu dhabi', netherlands: 'holland amsterdam', czechia: 'czech republic prague',
  switzerland: 'swiss', france: 'paris', italy: 'rome', germany: 'berlin', spain: 'madrid', japan: 'tokyo osaka',
  china: 'beijing shanghai', australia: 'sydney melbourne', canada: 'toronto vancouver',
};
/** Schengen countries are also in Europe. */
const REGION_ALSO: Record<string, string> = { schengen: 'europe eu' };

/** Countries that take visas, each with its visa types, in the CMS order. */
export function visaCountries(services: VisaService[]): VisaCountry[] {
  const out = new Map<string, VisaCountry>();
  for (const s of services) {
    if (s.kind !== 'visa' || !s.country) continue;
    const c = out.get(s.country.slug) || { ...s.country, services: [] };
    c.services.push(s);
    out.set(c.slug, c);
  }
  return [...out.values()];
}

/** "Tourist visa", "Tourist visa and Multiple-entry visa" or "3 visa types". */
export function visaTypesText(titles: string[]) {
  if (titles.length <= 1) return titles[0] || '';
  if (titles.length === 2) return `${titles[0]} and ${titles[1].charAt(0).toLowerCase()}${titles[1].slice(1)}`;
  return `${titles.length} visa types`;
}

export interface SearchHit {
  key: string;
  kind: 'country' | 'visa' | 'passport' | 'region';
  label: string;
  detail: string;
  path: string;
  /** For kind 'region': the region to show in the list of destinations. */
  region?: string;
  /** Where the query was found in the label, to show it in bold. */
  match: [number, number] | null;
}

/** Event that shows one region in the list of destinations (sent by the search). */
export const SHOW_REGION = 'visa:show-region';

const words = (s: string) => s.split(/[\s(),/-]+/).filter(Boolean);
/** Every word of the query starts a word of the text (or, from 3 letters, appears in it). */
const hasAll = (text: string, tokens: string[]) => {
  const ws = words(text);
  return tokens.every(t => ws.some(w => w.startsWith(t)) || (t.length >= 3 && text.includes(t)));
};
const span = (label: string, q: string): [number, number] | null => {
  const at = fold(label).indexOf(q);
  return at < 0 ? null : [at, at + q.length];
};

/**
 * Countries first (best match first, then in the CMS order), then visa types that say more
 * than the country does (a second visa type, "multiple-entry"), then passport services.
 */
export function searchVisa(countries: VisaCountry[], services: VisaService[], raw: string, limit = 8): SearchHit[] {
  const q = fold(raw).replace(/\s+/g, ' ').trim();
  if (!q) return [];
  const tokens = words(q);

  /* How well a country matches: 0 its name starts with the query, 1 a word of its name,
     2 another name for it ("dubai"), 3 its region ("schengen"), 4 only the region's
     wording ("Europe: outside Schengen"), which counts only when nothing matches better. */
  const rankOf = (c: VisaCountry) => {
    const title = fold(c.title);
    const also = `${title} ${ALSO[c.slug] || ''}`;
    const region = `${also} ${fold(c.region)} ${REGION_ALSO[c.region] || ''}`;
    if (title.startsWith(q)) return 0;
    if (hasAll(title, tokens)) return 1;
    if (hasAll(also, tokens)) return 2;
    if (hasAll(region, tokens)) return 3;
    if (hasAll(`${region} ${fold(c.regionLabel)}`, tokens)) return 4;
    return -1;
  };
  const ranked = countries.map((c, i) => ({ c, i, rank: rankOf(c) })).filter(x => x.rank >= 0);
  const best = Math.min(...ranked.map(x => x.rank));
  const found = ranked.filter(x => x.rank < 4 || best === 4).sort((a, b) => a.rank - b.rank || a.i - b.i);

  // A whole region ("schengen", "asia") also gets one result that lists all its countries
  const hits: SearchHit[] = [];
  const regions = new Map<string, { label: string; count: number }>();
  found.forEach(({ c, rank }) => {
    if (rank < 3) return;
    const r = regions.get(c.region) || { label: c.regionLabel, count: countries.filter(x => x.region === c.region).length };
    regions.set(c.region, r);
  });
  for (const [region, { label, count }] of regions) {
    if (count < 3) continue;
    hits.push({
      key: `r-${region}`, kind: 'region', label: `All ${count} countries in ${label}`, detail: 'Show them in the list below',
      path: '#all-destinations', region, match: null,
    });
  }

  hits.push(...found.slice(0, 6).map(({ c }): SearchHit => ({
    key: `c-${c.slug}`, kind: 'country', label: c.title, path: c.path, match: span(c.title, q),
    detail: [c.regionLabel, visaTypesText(c.services.map(s => s.title))].filter(Boolean).join(' · '),
  })));

  // A visa type is its own result when the country has more than one, or the query names it
  const common = new Map<string, number>();
  services.forEach(s => common.set(fold(s.title), (common.get(fold(s.title)) || 0) + 1));
  const only = found.length === 1 ? found[0].c : null;
  const visas = services.filter(s => {
    if (s.kind !== 'visa' || !s.country) return false;
    if (only && s.country.slug === only.slug) return only.services.length > 1;
    const distinctive = (common.get(fold(s.title)) || 0) <= 3;
    return (distinctive || tokens.length > 1) && hasAll(`${fold(s.name)} ${ALSO[s.country.slug] || ''}`, tokens);
  });
  const passports = services.filter(s => s.kind === 'passport' && hasAll(`${fold(s.name)} passport dfa philippine`, tokens));
  for (const s of [...visas.slice(0, 4), ...passports]) {
    hits.push({
      key: `s-${s.id}`, kind: s.kind, label: s.name, path: s.path, match: span(s.name, q),
      detail: s.kind === 'passport' ? 'Philippine passport' : s.country?.title || '',
    });
  }
  // Nothing more specific: show the visa types the words match ("tourist")
  if (!hits.length) {
    services.filter(s => s.kind === 'visa' && hasAll(fold(s.name), tokens)).slice(0, limit).forEach(s => hits.push({
      key: `s-${s.id}`, kind: 'visa', label: s.name, path: s.path, match: span(s.name, q), detail: s.country?.title || '',
    }));
  }
  return hits.slice(0, limit);
}
