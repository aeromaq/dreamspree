'use client';
/* "Where are you going?" at the top of /visa: type a country, city or visa and pick a
   result to open it. A combobox (ARIA 1.2): arrows move through the results, Enter opens
   one, Escape closes the list. */
import { useRouter } from 'next/navigation';
import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { useSiteContent } from '@/components/providers/ContentProvider';
import { ConsultButton } from '@/components/ui/ConsultButton';
import { motionEnabled } from '@/lib/motion';
import { SHOW_REGION, searchVisa, visaCountries, type SearchHit } from '@/lib/visa-search';

function Label({ hit }: { hit: SearchHit }) {
  if (!hit.match) return <>{hit.label}</>;
  const [a, b] = hit.match;
  return <>{hit.label.slice(0, a)}<mark>{hit.label.slice(a, b)}</mark>{hit.label.slice(b)}</>;
}

export function DestinationSearch() {
  const { visa } = useSiteContent();
  const router = useRouter();
  const id = useId();
  const inputId = `${id}-q`;
  const listId = `${id}-list`;
  const optionId = (i: number) => `${id}-opt-${i}`;
  const wrap = useRef<HTMLFormElement>(null);

  const [q, setQ] = useState('');
  const [focused, setFocused] = useState(false);
  const [closed, setClosed] = useState(false);
  const [active, setActive] = useState(-1);

  const countries = useMemo(() => visaCountries(visa), [visa]);
  const hits = useMemo(() => searchVisa(countries, visa, q), [countries, visa, q]);
  const typed = q.trim() !== '';
  const open = focused && typed && !closed;

  // Keep the highlighted result in view when the list scrolls
  useEffect(() => {
    if (active >= 0) document.getElementById(`${id}-opt-${active}`)?.scrollIntoView({ block: 'nearest' });
  }, [active, id]);

  const go = (hit: SearchHit) => {
    setClosed(true);
    setActive(-1);
    if (hit.kind === 'region') {
      // Show the region in the list of destinations below, and move there
      window.dispatchEvent(new CustomEvent(SHOW_REGION, { detail: hit.region }));
      const list = document.getElementById('all-destinations');
      list?.scrollIntoView({ behavior: motionEnabled() ? 'smooth' : 'auto', block: 'start' });
      document.getElementById('visa-dir-title')?.focus({ preventScroll: true });
      return;
    }
    setQ(hit.label);
    router.push(hit.path);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (!typed || !hits.length) return;
      e.preventDefault();
      setClosed(false);
      const n = hits.length;
      setActive(a => (e.key === 'ArrowDown' ? (a + 1) % n : a <= 0 ? n - 1 : a - 1));
    } else if (e.key === 'Enter' && open && active >= 0 && hits[active]) {
      e.preventDefault();
      go(hits[active]);
    } else if (e.key === 'Escape') {
      if (open) { e.preventDefault(); setClosed(true); setActive(-1); }
      else if (q) { e.preventDefault(); setQ(''); }
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (hits[0]) go(hits[0]);
    else document.getElementById(inputId)?.focus();
  };

  const status = !open ? '' : hits.length
    ? `${hits.length} ${hits.length === 1 ? 'result' : 'results'}. Use the up and down arrows to choose one.`
    : 'No matching destination.';

  return (
    <form
      ref={wrap} role="search" className="visa-search" onSubmit={onSubmit} aria-label="Visa destinations"
      onFocus={() => setFocused(true)}
      onBlur={e => { if (!wrap.current?.contains(e.relatedTarget as Node | null)) { setFocused(false); setActive(-1); } }}
    >
      <label className="visa-search__label" htmlFor={inputId}>Where are you going?</label>
      <div className="visa-search__box">
        <input
          id={inputId} className="visa-search__input" type="text" role="combobox" value={q}
          placeholder="Country or city, like Japan" autoComplete="off" spellCheck={false} enterKeyHint="search"
          aria-autocomplete="list" aria-expanded={open} aria-controls={listId}
          aria-activedescendant={open && active >= 0 ? optionId(active) : undefined}
          onChange={e => { setQ(e.target.value); setClosed(false); setActive(-1); }}
          onKeyDown={onKeyDown}
        />
        <button type="submit" className="btn btn--primary visa-search__go">Search</button>
        <div className="visa-search__pop" hidden={!open}>
          <ul id={listId} role="listbox" aria-label="Destinations and services" hidden={!hits.length}>
            {hits.map((h, i) => (
              <li
                key={h.key} id={optionId(i)} role="option" aria-selected={i === active}
                className={`visa-search__opt${i === active ? ' is-active' : ''}`}
                onMouseDown={e => e.preventDefault()} onMouseMove={() => setActive(i)} onClick={() => go(h)}
              >
                <span className="visa-search__name"><Label hit={h} /></span>
                <span className="visa-search__detail">{h.detail}</span>
              </li>
            ))}
          </ul>
          {!hits.length ? (
            <div className="visa-search__none">
              <p>We have no page for &ldquo;{q.trim()}&rdquo; yet.</p>
              <ConsultButton className="btn btn--link">Ask a consultant about it</ConsultButton>
            </div>
          ) : null}
        </div>
      </div>
      <p className="sr-only" role="status" aria-live="polite">{status}</p>
    </form>
  );
}
