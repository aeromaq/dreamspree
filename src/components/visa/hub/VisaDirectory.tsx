'use client';
/* Every country on /visa by region, A to Z within each, with a region filter. On phones
   the list starts short and opens with "Show all". */
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useSiteContent } from '@/components/providers/ContentProvider';
import { ConsultButton } from '@/components/ui/ConsultButton';
import { SHOW_REGION, visaCountries } from '@/lib/visa-search';

/** Countries shown on phones before "Show all" (the rest are marked data-later; see .visa-dir__groups in visa.css). */
const SHORT = 8;

export function VisaDirectory() {
  const { visa } = useSiteContent();
  const countries = useMemo(() => visaCountries(visa), [visa]);
  const regions = useMemo(() => {
    const seen = new Map<string, { label: string; count: number }>();
    countries.forEach(c => {
      const r = seen.get(c.region);
      if (r) r.count += 1;
      else seen.set(c.region, { label: c.regionLabel, count: 1 });
    });
    return [...seen];
  }, [countries]);
  const [region, setRegion] = useState('');
  const [all, setAll] = useState(false);

  // "All 16 countries in …" in the destination search
  useEffect(() => {
    const show = (e: Event) => {
      const r = (e as CustomEvent<string>).detail;
      if (regions.some(([key]) => key === r)) { setRegion(r); setAll(true); }
    };
    window.addEventListener(SHOW_REGION, show);
    return () => window.removeEventListener(SHOW_REGION, show);
  }, [regions]);

  // The regions to show, each with its countries A to Z; on phones only the first few show at first
  const groups = useMemo(() => {
    let n = 0;
    return regions.filter(([r]) => !region || r === region).map(([r, { label }]) => {
      const items = countries.filter(c => c.region === r).sort((a, b) => a.title.localeCompare(b.title))
        .map(c => ({ c, later: n++ >= SHORT }));
      return { region: r, label, items };
    });
  }, [countries, regions, region]);
  const shown = groups.reduce((t, g) => t + g.items.length, 0);
  const regionLabel = groups.length === 1 ? groups[0].label : '';

  if (!countries.length) return null;
  return (
    <section className="section section--sand visa-dir" id="all-destinations" aria-labelledby="visa-dir-title">
      <div className="container">
        <div className="visa-dir__head">
          <div>
            <h2 className="display" id="visa-dir-title" tabIndex={-1}>All destinations</h2>
            <p className="visa-dir__count">{countries.length} countries, each with its own requirements</p>
          </div>
          {regions.length > 1 ? (
            <div className="visa-dir__filters" role="group" aria-label="Show countries in">
              <button type="button" className="visa-dir__filter" aria-pressed={!region} onClick={() => setRegion('')}>All</button>
              {regions.map(([r, { label, count }]) => (
                <button key={r} type="button" className="visa-dir__filter" aria-pressed={region === r} onClick={() => setRegion(r)}>
                  {label} <span className="visa-dir__n">{count}</span>
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className={`visa-dir__groups${all ? ' is-open' : ''}`} id="visa-dir-list">
          {groups.map(g => (
            <div key={g.region} className="visa-dir__group" data-later={g.items.every(i => i.later) || undefined}>
              {region ? null : <h3 className="visa-dir__region">{g.label}</h3>}
              <ul>
                {g.items.map(({ c, later }) => (
                  <li key={c.slug} data-later={later || undefined}>
                    <Link href={c.path}>
                      <span className="visa-dir__name">{c.title}</span>
                      {c.services.length > 1 ? <span className="visa-dir__types">{c.services.length} visa types</span> : null}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="sr-only" role="status" aria-live="polite">
          {region ? `Showing ${shown} ${shown === 1 ? 'country' : 'countries'} in ${regionLabel}` : ''}
        </p>

        <div className="visa-dir__foot">
          {shown > SHORT ? (
            <button type="button" className="btn btn--ghost visa-dir__more" aria-expanded={all} aria-controls="visa-dir-list" onClick={() => setAll(v => !v)}>
              {all ? 'Show fewer' : `Show all ${shown}`}
            </button>
          ) : null}
          <p className="visa-dir__ask">
            Going somewhere not listed? <ConsultButton className="btn btn--link">Ask a consultant</ConsultButton>
          </p>
        </div>
      </div>
    </section>
  );
}
