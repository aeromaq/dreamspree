'use client';
/* The countries on /visa: type a country or pick a region, then open its visa. */
import Link from 'next/link';
import { useDeferredValue, useMemo, useState } from 'react';
import { useSiteContent } from '@/components/providers/ContentProvider';
import { Icon } from '@/components/ui/Icon';
import { feeText } from '@/lib/visa';
import type { VisaService } from '@/types';

interface Country { slug: string; title: string; path: string; region: string; regionLabel: string; services: VisaService[] }

const fold = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
/** Names people also search by. */
const ALSO: Record<string, string> = {
  'south-korea': 'korea', 'united-states': 'usa america us', 'united-kingdom': 'uk england britain london',
  'united-arab-emirates': 'uae dubai abu dhabi', netherlands: 'holland', czechia: 'czech republic prague',
  switzerland: 'swiss', france: 'paris', italy: 'rome', germany: 'berlin', spain: 'madrid',
};

export function VisaFinder() {
  const { visa } = useSiteContent();
  const [q, setQ] = useState('');
  const [region, setRegion] = useState('');
  const query = fold(useDeferredValue(q).trim());

  const countries = useMemo(() => {
    const out: Country[] = [];
    for (const s of visa) {
      if (s.kind !== 'visa' || !s.country) continue;
      let c = out.find(x => x.slug === s.country!.slug);
      if (!c) { c = { ...s.country, services: [] }; out.push(c); }
      c.services.push(s);
    }
    return out;
  }, [visa]);
  const regions = useMemo(() => {
    const seen = new Map<string, string>();
    countries.forEach(c => { if (!seen.has(c.region)) seen.set(c.region, c.regionLabel); });
    return [...seen];
  }, [countries]);

  const shown = countries.filter(c =>
    (!region || c.region === region) && (!query || fold(`${c.title} ${c.regionLabel} ${ALSO[c.slug] || ''}`).includes(query)));
  const groups = regions
    .map(([id, label]) => ({ id, label, items: shown.filter(c => c.region === id) }))
    .filter(g => g.items.length);

  if (!countries.length) return null;
  return (
    <section className="section" aria-labelledby="visa-finder-title">
      <div className="container">
        <div className="visa-finder__head">
          <div>
            <p className="eyebrow">{countries.length} countries</p>
            <h2 className="display" id="visa-finder-title">Where are you going?</h2>
          </div>
          <label className="visa-finder__search">
            <Icon name="search" />
            <span className="sr-only">Search for a country</span>
            <input className="input" type="search" placeholder="Search a country, e.g. Japan" value={q}
              onChange={e => setQ(e.target.value)} autoComplete="off" />
          </label>
        </div>
        <div className="chip-row" role="group" aria-label="Filter by region">
          <button type="button" className="chip" aria-pressed={!region} onClick={() => setRegion('')}>All</button>
          {regions.map(([id, label]) => (
            <button key={id} type="button" className="chip" aria-pressed={region === id} onClick={() => setRegion(region === id ? '' : id)}>{label}</button>
          ))}
        </div>

        {groups.length ? groups.map(g => (
          <div key={g.id} className="visa-region">
            <h3 className="visa-region__title">{g.label}</h3>
            <ul className="visa-countries">
              {g.items.map(c => {
                const only = c.services.length === 1 ? c.services[0] : null;
                const online = c.services.some(s => s.online);
                return (
                  <li key={c.slug}>
                    <Link className="visa-country" href={only ? only.path : c.path}>
                      <span className="visa-country__code" aria-hidden="true">{c.title.slice(0, 2).toUpperCase()}</span>
                      <span className="visa-country__text">
                        <strong>{c.title}</strong>
                        <span>{only ? `${only.title} · ${feeText(only.fee)}` : `${c.services.length} visa types`}</span>
                      </span>
                      {online ? <span className="badge badge--online">Apply online</span> : null}
                      <Icon name="chevronRight" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        )) : (
          <div className="visa-empty">
            <p><strong>No country matches &ldquo;{q}&rdquo;.</strong> We also help with visas for other countries: ask a consultant and we will tell you what you need.</p>
          </div>
        )}
      </div>
    </section>
  );
}
