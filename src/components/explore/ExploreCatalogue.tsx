'use client';
/* Explore: destination rail, filters, sort and results. Filter state lives here and is
   mirrored into the URL (history.replaceState) so a filtered view can be shared. */
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { PackageCard } from '@/components/cards/PackageCard';
import { Icon } from '@/components/ui/Icon';
import { Picture } from '@/components/ui/Picture';
import { useActions } from '@/components/providers/ActionsProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { useSiteContent } from '@/components/providers/ContentProvider';
import { useToday } from '@/components/providers/TodayProvider';
import { departuresFor, getDestination } from '@/lib/catalog';
import { daysBetween } from '@/lib/dates';
import { fmtDate, fmtPHP, fmtRange } from '@/lib/format';
import { imgAttrs } from '@/lib/images';
import { paxLabel } from '@/lib/pax';
import { whenText, type WhenValue } from '@/lib/when';
import type { TravelPackage, TripType } from '@/types';

export interface ExploreQuery {
  q: string; dest: string; type: string; sort: string;
  pax: string; date: string; adults: string; children: string; group: boolean;
  when: string; depart: string; ret: string; month: string; nights: string;
}

type Duration = 'any' | 'short' | 'mid' | 'long';
type Sort = 'recommended' | 'price-asc' | 'price-desc' | 'dur-asc' | 'dur-desc';

const DATE_KEYS = ['when', 'depart', 'ret', 'month', 'nights'] as const;
const DURATIONS: [Duration, string][] = [['any', 'Any length'], ['short', 'Up to 3 days'], ['mid', '4 to 5 days'], ['long', '6 days or more']];
const DURATION_CHIP: Record<Exclude<Duration, 'any'>, string> = { short: 'Up to 3 days', mid: '4 to 5 days', long: '6+ days' };
const SORTS: [Sort, string][] = [['recommended', 'Recommended'], ['price-asc', 'Price: low to high'], ['price-desc', 'Price: high to low'], ['dur-asc', 'Duration: shortest'], ['dur-desc', 'Duration: longest']];
type Sorter = (a: TravelPackage, b: TravelPackage) => number;
const SORTERS: Record<Exclude<Sort, 'recommended'>, Sorter> = {
  'price-asc': (a, b) => a.priceFrom - b.priceFrom,
  'price-desc': (a, b) => b.priceFrom - a.priceFrom,
  'dur-asc': (a, b) => a.duration.days - b.duration.days,
  'dur-desc': (a, b) => b.duration.days - a.duration.days,
};
/** Packages featured on the homepage first, in that order; the rest keep the CMS order. */
const recommended = (featured: string[]): Sorter => (a, b) => (featured.indexOf(a.id) + 1 || 99) - (featured.indexOf(b.id) + 1 || 99);
const VISA_ROUTE: Record<string, string> = { japan: 'japan', 'south-korea': 'korea' };

function initialDuration(q: ExploreQuery): Duration {
  // A flexible search ("5 nights, any month") pre-sets the duration filter
  if (q.when === 'flex' && +q.nights) { const days = +q.nights + 1; return days <= 3 ? 'short' : days <= 5 ? 'mid' : 'long'; }
  return 'any';
}

export function ExploreCatalogue({ query }: { query: ExploreQuery }) {
  const { packages, destinations, featured } = useSiteContent();
  const { MAX, REGIONS, CATEGORIES } = useMemo(() => ({
    MAX: Math.max(10000, ...packages.map(p => p.priceFrom)),
    REGIONS: [...new Set(destinations.map(d => d.region))],
    CATEGORIES: [...new Set(packages.map(p => p.category))],
  }), [packages, destinations]);
  const today = useToday();
  const toast = useToast();
  const { openEnquiry, openCustomTrip } = useActions();
  // Search context from the homepage (fixed for this visit)
  const ctx = useMemo(() => ({ ...query, pax: query.pax || (query.adults ? String(+query.adults + (+query.children || 0)) : '') }), [query]);
  const hasDates = !!(ctx.depart || ctx.month);

  const [q, setQ] = useState(query.q);
  const [qInput, setQInput] = useState(query.q);
  const [dest, setDest] = useState(query.dest);
  const [types, setTypes] = useState<TripType[]>(query.type === 'domestic' || query.type === 'international' ? [query.type] : []);
  const [regions, setRegions] = useState<string[]>([]);
  const [budget, setBudget] = useState(MAX);
  const [duration, setDuration] = useState<Duration>(() => initialDuration(query));
  const [categories, setCategories] = useState<string[]>([]);
  const [sort, setSort] = useState<Sort>((SORTS.find(s => s[0] === query.sort)?.[0]) || 'recommended');
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Debounced free-text search
  useEffect(() => {
    const t = setTimeout(() => setQ(qInput.trim()), 180);
    return () => clearTimeout(t);
  }, [qInput]);

  /* A package "matches" when one of its departures falls in the chosen month, or within 3 days of the chosen date */
  const matchFor = (p: TravelPackage): string | null => {
    if (!hasDates) return null;
    const d = departuresFor(p, today).find(x => (ctx.depart ? Math.abs(daysBetween(x.date, ctx.depart)) <= 3 : x.date.startsWith(ctx.month)));
    return d ? `${fmtRange(d.date, d.ret)} · fits your dates` : null;
  };

  const list = packages.filter(p => {
    if (dest && p.destinationId !== dest) return false;
    if (types.length && !types.includes(p.type)) return false;
    if (regions.length && !regions.includes(p.region)) return false;
    if (budget < MAX && p.priceFrom > budget) return false;
    if (duration === 'short' && p.duration.days > 3) return false;
    if (duration === 'mid' && (p.duration.days < 4 || p.duration.days > 5)) return false;
    if (duration === 'long' && p.duration.days < 6) return false;
    if (categories.length && !categories.includes(p.category)) return false;
    if (q) {
      const s = q.toLowerCase();
      if (![p.title, p.destination, p.country, p.summary, p.category, ...p.highlights].join(' ').toLowerCase().includes(s)) return false;
    }
    return true;
  }).sort(sort === 'recommended' ? recommended(featured) : SORTERS[sort]);
  if (hasDates && sort === 'recommended') list.sort((a, b) => (matchFor(b) ? 1 : 0) - (matchFor(a) ? 1 : 0));

  // Travelers and dates from the search are carried into each package page
  const carry = (() => {
    const u = new URLSearchParams();
    if (ctx.adults) { u.set('adults', ctx.adults); if (+ctx.children) u.set('children', ctx.children); if (ctx.group) u.set('group', '1'); }
    else if (ctx.pax) u.set('pax', ctx.pax);
    DATE_KEYS.forEach(k => { if (ctx[k]) u.set(k, ctx[k]); });
    if (!hasDates && ctx.date) u.set('date', ctx.date);
    return u;
  })();
  const carryQuery = carry.toString();

  // Keep the URL shareable
  useEffect(() => {
    const u = new URLSearchParams();
    if (dest) u.set('dest', dest);
    if (types.length === 1) u.set('type', types[0]);
    if (q) u.set('q', q);
    if (sort !== 'recommended') u.set('sort', sort);
    carry.forEach((v, k) => u.set(k, v));
    const qs = u.toString();
    window.history.replaceState(window.history.state, '', window.location.pathname + (qs ? '?' + qs : '') + window.location.hash);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- carryQuery stands in for carry
  }, [dest, types, q, sort, carryQuery]);

  // /explore#packages scrolls to the results
  useEffect(() => {
    if (window.location.hash !== '#packages') return;
    const t = setTimeout(() => document.getElementById('packages')?.scrollIntoView({ behavior: 'smooth' }), 300);
    return () => clearTimeout(t);
  }, []);

  const clearAll = (announce = true) => {
    setQ(''); setQInput(''); setDest(''); setTypes([]); setRegions([]); setBudget(MAX); setDuration('any'); setCategories([]);
    if (announce) toast('Filters cleared.');
  };
  const toggle = <T,>(arr: T[], v: T, on: boolean) => (on ? [...arr, v] : arr.filter(x => x !== v));

  /* ----- Active filter chips ----- */
  const chips: { label: string; clear: () => void }[] = [];
  if (dest) chips.push({ label: getDestination(dest)?.name || dest, clear: () => setDest('') });
  types.forEach(t => chips.push({ label: t === 'domestic' ? 'Domestic' : 'International', clear: () => setTypes(x => x.filter(y => y !== t)) }));
  regions.forEach(r => chips.push({ label: r, clear: () => setRegions(x => x.filter(y => y !== r)) }));
  if (budget < MAX) chips.push({ label: 'Up to ' + fmtPHP(budget), clear: () => setBudget(MAX) });
  if (duration !== 'any') chips.push({ label: DURATION_CHIP[duration], clear: () => setDuration('any') });
  categories.forEach(c => chips.push({ label: c, clear: () => setCategories(x => x.filter(y => y !== c)) }));
  if (q) chips.push({ label: `“${q}”`, clear: () => { setQ(''); setQInput(''); } });

  /* ----- Search context line ----- */
  const whenLabel = (ctx.when || ctx.depart || ctx.month) ? whenText(ctx as unknown as WhenValue) : ctx.date ? fmtDate(ctx.date) : '';
  const who = ctx.adults ? paxLabel(+ctx.adults || 1, +ctx.children || 0, 'traveler', undefined, ctx.group) : ctx.pax ? `${ctx.pax} traveler${ctx.pax === '1' ? '' : 's'}` : '';

  const d = dest ? getDestination(dest) : undefined;
  const visaLine = !d ? '' : d.visa === 'required' ? 'Visa required for Philippine passport holders. Dreamspree prepares the checklist and books the appointment.'
    : d.visa === 'visa-free' ? 'Visa-free for short visits on a Philippine passport. Your consultant confirms the latest entry rules.'
      : d.visa === 'check' ? 'Entry rules change. Your consultant confirms what applies to your dates.' : 'Domestic trip, no visa needed.';

  const resultsRef = useRef<HTMLDivElement>(null);

  return (
    <section className="section section--tight" aria-labelledby="dest-rail-title">
      <div className="container">
        <h2 id="dest-rail-title" className="eyebrow" style={{ marginBottom: '.25rem' }}>Choose a destination</h2>
        <div className="dest-rail" role="group" aria-label="Filter by destination">
          <button type="button" className="dest-pill" aria-pressed={!dest} onClick={() => setDest('')}>
            <span style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--color-brand-dark)', color: 'var(--color-text-on-dark)', display: 'grid', placeItems: 'center' }}><Icon name="globe" /></span>All destinations
          </button>
          {destinations.map(x => (
            <button key={x.id} type="button" className="dest-pill" aria-pressed={dest === x.id} onClick={() => setDest(cur => (cur === x.id ? '' : x.id))}>
              {/* eslint-disable-next-line @next/next/no-img-element -- 36px thumbnail */}
              <img {...imgAttrs(x.image, 80, 80)} sizes="36px" alt="" width={36} height={36} loading="lazy" />{x.name}
            </button>
          ))}
        </div>

        <div className="explore-layout" id="packages" style={{ marginTop: '1rem' }}>
          <aside className={`filters${filtersOpen ? ' is-open' : ''}`} id="filters-panel" aria-label="Package filters">
            <div className="filters__head"><h2>Filters</h2><button type="button" className="btn btn--link btn--sm" onClick={() => clearAll()}>Clear all</button></div>
            <div className="filter-group">
              <label className="field__label" htmlFor="f-q">Search</label>
              <div className="field__control"><Icon name="search" /><input className="input" id="f-q" type="search" placeholder="Destination or package" value={qInput} onChange={e => setQInput(e.target.value)} /></div>
            </div>
            <div className="filter-group"><span className="field__label">Trip type</span>
              <label className="checkbox"><input type="checkbox" checked={types.includes('domestic')} onChange={e => setTypes(x => toggle(x, 'domestic', e.target.checked))} /><span>Domestic (Philippines)</span></label>
              <label className="checkbox"><input type="checkbox" checked={types.includes('international')} onChange={e => setTypes(x => toggle(x, 'international', e.target.checked))} /><span>International</span></label>
            </div>
            <div className="filter-group"><span className="field__label">Region</span>
              {REGIONS.map(r => <label className="checkbox" key={r}><input type="checkbox" checked={regions.includes(r)} onChange={e => setRegions(x => toggle(x, r, e.target.checked))} /><span>{r}</span></label>)}
            </div>
            <div className="filter-group">
              <label className="field__label" htmlFor="f-budget">Budget per person (up to)</label>
              <input className="range" id="f-budget" type="range" min={10000} max={MAX} step={1000} value={budget} aria-valuetext={fmtPHP(budget)} onChange={e => setBudget(+e.target.value)} />
              <div className="range-out"><span>₱10,000</span><span>{fmtPHP(budget)}</span></div>
            </div>
            <div className="filter-group">
              <label className="field__label" htmlFor="f-dur">Trip duration</label>
              <select className="select" id="f-dur" value={duration} onChange={e => setDuration(e.target.value as Duration)}>
                {DURATIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
            <div className="filter-group"><span className="field__label">Travel type</span>
              <div className="cluster" style={{ gap: 6 }}>
                {CATEGORIES.map(c => <button key={c} type="button" className="chip" aria-pressed={categories.includes(c)} onClick={() => setCategories(x => toggle(x, c, !x.includes(c)))}>{c}</button>)}
              </div>
            </div>
            <p className="small muted" style={{ margin: 0 }}>All packages are sample data for this prototype. Prices are illustrative, per person, in PHP. Custom dates and groups of 13 or more are quoted by a consultant.</p>
          </aside>

          <div>
            <section className="dest-intro" hidden={!d} aria-live="polite">
              {d ? (
                <>
                  <div className="dest-intro__media"><Picture id={d.image} alt="" w={480} h={360} label={d.name} /></div>
                  <div className="dest-intro__body">
                    <p className="eyebrow" style={{ margin: 0 }}>{d.region} · Best {d.bestTime}</p>
                    <h2>{d.name}</h2>
                    <p>{d.blurb}</p>
                    {/visa/i.test(d.blurb) ? null : <p className="small"><strong>{visaLine}</strong></p>}
                    <div className="cluster" style={{ gap: 8, marginTop: 4 }}>
                      {VISA_ROUTE[d.id]
                        ? <Link className="btn btn--sm btn--primary" href={`/visa?dest=${VISA_ROUTE[d.id]}`}><Icon name="passport" /> Check visa readiness</Link>
                        : <button type="button" className="btn btn--sm btn--ghost" onClick={() => openEnquiry({ destination: d.name, title: `Plan a ${d.name} trip` })}><Icon name="headset" /> Ask a consultant</button>}
                      <button type="button" className="btn btn--sm btn--link" onClick={() => setDest('')}>Show all destinations</button>
                    </div>
                  </div>
                </>
              ) : null}
            </section>
            {who || whenLabel ? (
              <p className="notice" style={{ marginBottom: '1rem' }}>
                <Icon name="info" />
                <span>Showing packages{who ? <> for <strong>{who}</strong></> : null}{whenLabel ? <>, <strong>{whenLabel}</strong></> : null}. {hasDates ? 'Packages that depart on your dates come first. Different dates? Choose “Another date” on a package to make it a custom trip.' : 'Open a package to see its departures and add it to your Travel Cart.'}</span>
              </p>
            ) : null}
            <div className="results-bar">
              <div className="cluster">
                <button type="button" className="btn btn--ghost btn--sm filters-toggle" aria-expanded={filtersOpen} aria-controls="filters-panel" onClick={() => setFiltersOpen(o => !o)}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" width="16" height="16"><path d="M3 6h18M7 12h10M10 18h4" /></svg> Filters
                </button>
                <p className="results-bar__count" aria-live="polite"><span>{list.length}</span> package{list.length === 1 ? '' : 's'}{list.length !== packages.length ? ` of ${packages.length}` : ''}</p>
              </div>
              <div className="field" style={{ flexDirection: 'row', alignItems: 'center', gap: '.5rem' }}>
                <label className="field__label" htmlFor="sort">Sort</label>
                <select className="select" id="sort" value={sort} onChange={e => setSort(e.target.value as Sort)} style={{ minHeight: 42, paddingBlock: 6 }}>
                  {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </div>
            </div>
            <div className="active-filters" aria-label="Active filters">
              {chips.map(c => <button key={c.label} type="button" className="chip is-active" aria-label={`Remove filter ${c.label}`} onClick={c.clear}>{c.label} <Icon name="x" /></button>)}
            </div>
            <div className="grid grid--2" aria-live="polite" ref={resultsRef}>
              {list.length ? list.map(p => <PackageCard key={p.id} p={p} match={matchFor(p)} query={carryQuery} />) : (
                <div className="empty" style={{ gridColumn: '1/-1' }}>
                  <div className="empty__icon"><Icon name="search" /></div>
                  <h3>No packages match those filters</h3>
                  <p>Try widening your budget or duration, or ask a consultant to design a custom itinerary for you.</p>
                  <div className="cluster">
                    <button type="button" className="btn btn--primary" onClick={() => clearAll()}>Clear all filters</button>
                    <button type="button" className="btn btn--ghost" onClick={() => openCustomTrip()}><Icon name="sparkles" /> Build a custom trip</button>
                  </div>
                </div>
              )}
            </div>
            <div className="demo-banner" style={{ marginTop: '2rem' }}>
              <Icon name="info" />
              <span>Prices, departures and availability on this page are illustrative sample data for the prototype. A consultant confirms real pricing on enquiry.</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
