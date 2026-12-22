'use client';
/* Homepage search widget. Each tab asks only what that service needs.
   - Tours: trip type, then a destination, then dates that follow its departures.
   - Custom Trip: what to include, where, when and who.
   - Flights, hotels, transport, cruises, insurance and corporate travel are worldwide.
   - Visa, hotels and transport can add several lines at once ("Add another ...");
     flights can be multi-city.
   Everything except Tours and Custom Trip goes straight into the Travel Cart
   (corporate travel stays a proposal request). */
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react';
import { DestOptions } from '@/components/forms/DestOptions';
import { InclPicker } from '@/components/forms/InclPicker';
import { PaxPicker } from '@/components/forms/PaxPicker';
import { PlaceField, type PlaceHandle } from '@/components/forms/PlaceField';
import { SelectField } from '@/components/forms/SelectField';
import type { FieldHandle } from '@/components/forms/types';
import { WhenPicker, type WhenHandle } from '@/components/forms/WhenPicker';
import { Icon } from '@/components/ui/Icon';
import { useActions } from '@/components/providers/ActionsProvider';
import { useSiteContent } from '@/components/providers/ContentProvider';
import { useToday } from '@/components/providers/TodayProvider';
import { cartCatalog as C } from '@/data/cart-catalog';
import type { CartData, FlightLeg } from '@/lib/cart/types';
import { departuresFor, getDestination, getTransport, getVisaService, visaOptions } from '@/lib/catalog';
import type { SingleRoute } from '@/lib/includes';
import { motion } from '@/lib/motion';
import { SEARCH_TAB_EVENT } from '@/lib/search-tab';
import { paxToData, toPax, type Pax } from '@/lib/pax';
import { pickWhen, whenStateFrom, whenText, whenValueOf, type WhenMode, type WhenState } from '@/lib/when';
import type { CartKind, IconName, TripType } from '@/types';

export type TabId = 'tours' | 'custom' | 'visa' | 'flights' | 'hotels' | 'transport' | 'cruises' | 'insurance' | 'corporate';
type Trip = 'return' | 'oneway' | 'multi';
type Carry = CartData;

const TAB_LABEL: Record<TabId, string> = { tours: 'Packages', custom: 'Custom Trip', visa: 'Visa', flights: 'Flights', hotels: 'Hotels', transport: 'Transport', cruises: 'Cruises', insurance: 'Insurance', corporate: 'Corporate' };
const KIND: Partial<Record<TabId, CartKind>> = { flights: 'flight', hotels: 'hotel', transport: 'transport', cruises: 'cruise', insurance: 'insurance', visa: 'visa' };
// One tab per service the search knows how to handle; Custom Trip comes right after packages.
// Icons follow the services edited in the CMS.
const TABS: { id: TabId; icon: IconName }[] = [
  { id: 'tours', icon: 'compass' }, { id: 'custom', icon: 'sparkles' }, { id: 'visa', icon: 'passport' },
  { id: 'flights', icon: 'plane' }, { id: 'hotels', icon: 'bed' }, { id: 'transport', icon: 'car' },
  { id: 'cruises', icon: 'ship' }, { id: 'insurance', icon: 'shield' }, { id: 'corporate', icon: 'briefcase' },
];
const MAX_LEGS = 6;

/** Opens a search tab from elsewhere on the page (e.g. the menu's "Build a Custom Trip"). */

export function SearchWidget({ defaultTab = 'tours' }: { defaultTab?: TabId }) {
  const { services } = useSiteContent();
  const tabs = TABS.map(t => ({ ...t, icon: services.find(s => s.id === t.id)?.icon || t.icon }));
  const [tab, setTab] = useState<TabId>(defaultTab);
  const [seq, setSeq] = useState(0);
  const [carry, setCarry] = useState<Carry>({});
  const [type, setType] = useState<TripType>('international');
  const [trip, setTrip] = useState<Trip>('return');
  const [focusSel, setFocusSel] = useState('');
  const rootRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const tabEls = useRef<(HTMLButtonElement | null)[]>([]);
  const changed = useRef(false);

  const goTab = useCallback((id: TabId, values: Carry = {}, focus = true) => {
    changed.current = true;
    setCarry(values);
    setTab(id);
    setSeq(s => s + 1);
    setFocusSel('');
    const i = TABS.findIndex(t => t.id === id);
    if (focus && i >= 0) requestAnimationFrame(() => tabEls.current[i]?.focus());
  }, []);

  useEffect(() => { if (changed.current) motion.tabIn(panelRef.current); }, [tab, seq]);

  // /#custom opens straight on the Custom Trip tab (used by the menu)
  useEffect(() => {
    const open = (smooth: boolean) => {
      goTab('custom');
      if (smooth) { setTimeout(() => rootRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 0); return; }
      // On arrival from another page jump instantly (a slow smooth scroll would be
      // cancelled by the scroll animations measuring the new page), and again once
      // they and the closing menu have settled
      const jump = () => rootRef.current?.scrollIntoView({ block: 'center', behavior: 'instant' });
      jump();
      setTimeout(jump, 400);
    };
    if (window.location.hash === '#custom') open(false);
    const onHash = () => { if (window.location.hash === '#custom') open(true); };
    const onEvent = (e: Event) => { const id = (e as CustomEvent<TabId>).detail; if (id === 'custom') open(true); else goTab(id); };
    window.addEventListener('hashchange', onHash);
    window.addEventListener(SEARCH_TAB_EVENT, onEvent);
    return () => { window.removeEventListener('hashchange', onHash); window.removeEventListener(SEARCH_TAB_EVENT, onEvent); };
  }, [goTab]);

  const onTabKey = (i: number) => (e: KeyboardEvent) => {
    let to = i;
    if (e.key === 'ArrowRight') to = (i + 1) % TABS.length;
    else if (e.key === 'ArrowLeft') to = (i - 1 + TABS.length) % TABS.length;
    else if (e.key === 'Home') to = 0;
    else if (e.key === 'End') to = TABS.length - 1;
    else return;
    e.preventDefault();
    goTab(TABS[to].id);
  };

  /** Flights: switching to or from Multi-city redraws the tab, keeping what was entered. */
  const remountFlights = (next: Trip, values: Carry) => {
    setTrip(next);
    setCarry(values);
    setSeq(s => s + 1);
    setFocusSel(`input[name="sw-trip"][value="${next}"]`);
  };

  return (
    <section ref={rootRef} className="search-widget search-widget--float" aria-label="Search travel services" data-hero="search">
      <div className="search-tabs" role="tablist" aria-label="Service category">
        {tabs.map((t, i) => (
          <button key={t.id} ref={el => { tabEls.current[i] = el; }} type="button" role="tab"
            className={`search-tab${t.id === 'custom' ? ' search-tab--custom' : ''}`} id={`stab-${t.id}`}
            aria-selected={tab === t.id} aria-controls="spanel" tabIndex={tab === t.id ? 0 : -1}
            onClick={() => { if (tab !== t.id) goTab(t.id, {}, false); }} onKeyDown={onTabKey(i)}>
            {TAB_LABEL[t.id]}
          </button>
        ))}
      </div>
      <div className="search-panel" id="spanel" role="tabpanel" aria-labelledby={`stab-${tab}`} ref={panelRef}>
        <TabForm key={`${tab}-${seq}`} tab={tab} carry={carry} type={type} setType={setType} trip={trip} setTrip={setTrip}
          goTab={goTab} remountFlights={remountFlights} focusSel={focusSel} />
      </div>
    </section>
  );
}

interface TabFormProps {
  tab: TabId;
  carry: Carry;
  type: TripType;
  setType: (t: TripType) => void;
  trip: Trip;
  setTrip: (t: Trip) => void;
  goTab: (id: TabId, values?: Carry) => void;
  remountFlights: (next: Trip, values: Carry) => void;
  focusSel: string;
}

interface Leg extends Partial<FlightLeg> { key: number }

const WHEN_MODES: Record<TabId, WhenMode[]> = {
  tours: ['dates', 'month', 'flex'], custom: ['dates', 'month', 'flex'], visa: ['dates', 'month'], flights: ['dates'], hotels: ['dates'],
  transport: ['dates'], cruises: ['month', 'dates', 'flex'], insurance: ['dates'], corporate: ['dates', 'month', 'flex'],
};

function initialPax(tab: TabId, carry: Carry): Pax {
  switch (tab) {
    case 'custom': case 'flights': return toPax({ adults: carry.adults || 2, children: carry.children || 0, group: carry.group });
    case 'visa': return toPax({ adults: 1, children: 0 });
    case 'hotels': return toPax({ adults: 2, children: 0 }, true);
    case 'corporate': return toPax({ adults: 10, children: 0 });
    default: return toPax({ adults: 2, children: 0 });
  }
}

/** Secondary action under a search form ("Add another city" …). */
function Alt({ onClick, icon, strong, text }: { onClick: () => void; icon: IconName; strong: string; text?: string }) {
  return (
    <button type="button" className="search-form__alt" onClick={onClick}>
      <Icon name={icon} /><span><strong>{strong}</strong>{text ? ` ${text}` : ''}</span><Icon name="arrowRight" className="arrow" />
    </button>
  );
}

interface LegRefs { from: PlaceHandle | null; to: PlaceHandle | null; date: HTMLInputElement | null }
/** Stable React keys for added flight legs; only uniqueness matters. */
let legSeq = 0;
const nextKey = () => ++legSeq;

function TabForm({ tab, carry, type, setType, trip, setTrip, goTab, remountFlights, focusSel }: TabFormProps) {
  const { packages, destinations } = useSiteContent();
  const router = useRouter();
  const actions = useActions();
  const today = useToday();
  const formRef = useRef<HTMLFormElement>(null);
  const paxRef = useRef<FieldHandle>(null);
  const whenRef = useRef<WhenHandle>(null);
  const inclRef = useRef<FieldHandle>(null);
  const placeRef = useRef<PlaceHandle>(null);
  const legRefs = useRef(new Map<number, LegRefs>());
  // Callback ref for one field of one flight leg (the map is only touched outside render)
  const legRef = <K extends keyof LegRefs>(key: number, slot: K) => (el: LegRefs[K]) => {
    const r = legRefs.current.get(key) || { from: null, to: null, date: null };
    r[slot] = el;
    legRefs.current.set(key, r);
  };

  const modes = WHEN_MODES[tab];
  const [pax, setPax] = useState<Pax>(() => initialPax(tab, carry));
  const [when, setWhen] = useState<WhenState>(() => {
    if (tab === 'custom') return whenStateFrom(pickWhen(carry), modes);
    if (tab === 'flights' && carry.depart) return whenStateFrom(pickWhen({ when: 'dates', depart: carry.depart, ret: trip === 'oneway' ? '' : carry.ret }), modes);
    return whenStateFrom(pickWhen({}), modes);
  });
  const [dest, setDest] = useState('');
  const [incl, setIncl] = useState<string[]>(() => (Array.isArray(carry.incl) ? carry.incl : []));
  const [place, setPlace] = useState(() => {
    if (tab === 'custom') return String(carry.where || '');
    if (tab === 'flights') return String(carry.origin || 'MNL');
    if (tab === 'hotels') return String(carry.where || '');
    if (tab === 'transport') return String(carry.place || '');
    return '';
  });
  const [to, setTo] = useState(String(carry.to || ''));
  const [select, setSelect] = useState(() => {
    if (tab === 'visa') return visaOptions()[0].id;
    if (tab === 'transport') return String(carry.service || C.transportServices[0].id);
    if (tab === 'cruises') return C.cruiseRegions[0];
    if (tab === 'flights') return String(carry.cabin || 'Economy');
    return '';
  });
  const [legs, setLegs] = useState<Leg[]>(() => {
    const start: Partial<FlightLeg>[] = Array.isArray(carry.legs) && carry.legs.length >= 2 ? carry.legs : [{ origin: 'MNL' }, {}];
    return start.map(l => ({ ...l, key: nextKey() }));
  });
  const [legErr, setLegErr] = useState<{ key: number; msg: string } | null>(null);

  useEffect(() => {
    if (focusSel) formRef.current?.querySelector<HTMLElement>(focusSel)?.focus();
  }, [focusSel]);

  /* Tours: months and departures that exist for the chosen trip type and destination */
  const tourPkgs = packages.filter(p => p.type === type && (!dest || p.destinationId === dest));
  const tourMonths = (() => {
    const m: Record<string, number> = {};
    tourPkgs.forEach(p => departuresFor(p, today).forEach(d => { const k = d.date.slice(0, 7); m[k] = (m[k] || 0) + 1; }));
    return Object.keys(m).sort().map(value => ({ value, count: m[value] }));
  })();
  const tourSuggest = (() => {
    const d = getDestination(dest);
    if (!d) return { items: [], empty: 'Choose a destination to see its scheduled departures, or enter any dates.' };
    const items = tourPkgs.flatMap(p => departuresFor(p, today).map(x => ({ depart: x.date, ret: x.ret, title: `${p.title.split(':')[0]} · ${p.duration.days}D${p.duration.nights}N` })))
      .sort((a, b) => a.depart.localeCompare(b.depart));
    return { heading: `Scheduled departures for ${d.name}`, items };
  })();
  const typeCount = destinations.filter(d => d.type === type).length;
  const typeHelp = type === 'domestic' ? `${typeCount} Philippine destinations, no visa needed` : `${typeCount} destinations abroad, visa help included`;

  const transport = getTransport(select);
  const oneWay = tab === 'flights' ? trip === 'oneway' : tab === 'transport' ? transport?.dates === 'single' : false;
  const whenData = whenValueOf(when, { oneWay, months: tab === 'tours' ? tourMonths.map(m => m.value) : undefined });

  /** Everything the form holds, shaped like the prototype's FormData (cart items keep that shape). */
  const formData = (): CartData => {
    const base: CartData = { ...whenData, ...paxToData(pax) };
    switch (tab) {
      case 'tours': return { ...base, type, dest };
      case 'custom': return { ...base, where: place, incl };
      case 'visa': return { ...base, country: select };
      case 'flights': return { ...base, origin: place, to, trip, cabin: select };
      case 'hotels': return { ...base, city: place };
      case 'transport': return { ...base, service: select, place };
      case 'cruises': return { ...base, region: select };
      case 'insurance': case 'corporate': return { ...base, dest: place };
    }
  };

  /* ---------- Multi-city legs ---------- */
  const legValues = (): FlightLeg[] => legs.map(l => ({ origin: l.origin || '', to: l.to || '', depart: l.depart || '' }));
  const setLeg = (key: number, patch: Partial<FlightLeg>) => {
    if (legErr?.key === key) setLegErr(null);
    setLegs(ls => ls.map(l => (l.key === key ? { ...l, ...patch } : l)));
  };
  const addLeg = () => {
    if (legs.length >= MAX_LEGS) return;
    const last = legs[legs.length - 1];
    const key = nextKey();
    setLegs(ls => [...ls, { key, origin: last?.to || '' }]);
    requestAnimationFrame(() => {
      const row = formRef.current?.querySelector(`[data-leg="${key}"]`);
      motion.tabIn(row);
      const r = legRefs.current.get(key);
      (last?.to ? r?.to : r?.from)?.focus();
    });
  };
  const removeLeg = (key: number) => {
    setLegs(ls => ls.filter(l => l.key !== key));
    requestAnimationFrame(() => formRef.current?.querySelector<HTMLButtonElement>('[data-leg-add]')?.focus());
  };
  const readLegs = (): FlightLeg[] | null => {
    const out: FlightLeg[] = [];
    for (const l of legs) {
      const r = legRefs.current.get(l.key);
      if (!l.origin) { r?.from?.fail('Enter where this flight leaves from.'); return null; }
      if (!l.to) { r?.to?.fail('Enter where this flight goes.'); return null; }
      const failDate = (msg: string) => {
        setLegErr({ key: l.key, msg });
        r?.date?.focus();
        motion.shake(r?.date?.closest('.field'));
        return null;
      };
      if (!l.depart) return failDate('Choose a date for this flight.');
      if (l.depart < today) return failDate('Choose a date from today onwards.');
      if (out.length && l.depart < out[out.length - 1].depart) return failDate('This flight cannot leave before the one before it.');
      out.push({ origin: l.origin, to: l.to, depart: l.depart });
    }
    return out;
  };

  /* ---------- Changes that reshape the form ---------- */
  const onType = (t: TripType) => {
    setType(t);
    setDest('');
    motion.pop(formRef.current?.querySelector('#sw-dest')?.closest('.field__control'));
  };
  const onTrip = (next: Trip) => {
    if (trip !== 'multi' && next !== 'multi') { setTrip(next); return; }
    const p = { adults: pax.adults, children: pax.children, group: pax.group ? '1' : '' };
    if (next === 'multi') {
      remountFlights(next, { ...p, cabin: select, legs: [{ origin: place || 'MNL', to, depart: whenData.depart }, { origin: to, to: '', depart: whenData.ret }] });
    } else {
      const lv = legValues(), first = lv[0], last = lv[lv.length - 1];
      remountFlights(next, { ...p, origin: first?.origin, to: first?.to, depart: first?.depart, ret: lv.length > 1 ? last?.depart : '' });
    }
  };

  /* ---------- Secondary actions ---------- */
  const gotoCustom = () => {
    const d = getDestination(dest);
    goTab('custom', { ...formData(), where: d ? (d.type === 'domestic' ? `${d.name}, Philippines` : d.country) : '' });
  };
  const openMulti = (kind: 'visa' | 'hotel' | 'transport') => {
    if (paxRef.current && !paxRef.current.validate()) return;
    const data = formData();
    const p = { adults: pax.adults || 1, children: pax.children || 0, group: pax.group ? '1' : '', rooms: pax.rooms || 1 };
    const rows = {
      hotel: [{ city: data.city, depart: data.depart, ret: data.ret }, { depart: data.ret }],
      transport: [{ service: data.service, place: data.place, depart: data.depart, ret: data.ret }, { service: data.service === 'airport-transfer' ? 'airport-transfer' : 'day-tour', place: data.place }],
      visa: [{ country: data.country, depart: data.depart, ret: data.ret }, { country: data.country === 'japan' ? 'korea' : 'japan', depart: data.ret }],
    }[kind];
    actions.openCartMulti(kind, { rows, ...p });
  };
  // "Only need flights?" inside the Custom Trip tab: jump to that service's tab
  const onSingle = (_id: string, route: SingleRoute) => {
    const data = formData();
    goTab(route.tab as TabId, { ...data, place: data.where, ...(route.service ? { service: route.service } : {}) });
  };

  /* ---------- Submit ---------- */
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const data = formData();
    const adults = pax.adults || 1, children = pax.children || 0;
    if (paxRef.current && !paxRef.current.validate()) return;
    const whenOk = () => !whenRef.current || whenRef.current.validate();

    if (tab === 'tours') {
      if (!whenOk()) return;
      const q = new URLSearchParams();
      if (dest) q.set('dest', dest);
      q.set('type', type);
      (['when', 'depart', 'ret', 'month', 'nights'] as const).forEach(k => { if (whenData[k]) q.set(k, whenData[k]); });
      q.set('adults', String(adults));
      if (children) q.set('children', String(children));
      if (pax.group) q.set('group', '1');
      router.push('/explore?' + q.toString());
      return;
    }
    if (tab === 'custom') {
      if (inclRef.current && !inclRef.current.validate()) return;
      if (!whenOk()) return;
      actions.openCartForm('custom', { values: { ...data, incl, adults, children } });
      return;
    }
    if (tab === 'corporate') {
      if (!whenOk()) return;
      actions.routeService('corporate', {
        destination: place ? 'Other' : 'Multiple / undecided',
        travelers: adults + children,
        message: [place ? `Destination: ${place}.` : '', whenData.when ? `Travel dates: ${whenText(whenData)}.` : '', pax.group ? `Group of ${adults} delegates.` : ''].filter(Boolean).join(' '),
      });
      return;
    }
    const kind = KIND[tab];
    if (!kind) return;
    if (kind === 'flight' && trip === 'multi') {
      const lv = readLegs();
      if (!lv) return;
      actions.addAndShow('flight', { legs: lv, trip: 'multi', cabin: select || 'Economy', origin: lv[0].origin, to: lv[lv.length - 1].to, depart: lv[0].depart, adults, children, group: data.group });
      return;
    }
    if (kind === 'flight' && !to) { placeRef.current?.fail('Enter where you are flying to.'); return; }
    if (kind === 'hotel' && !place) { placeRef.current?.fail('Enter a city or area.'); return; }
    if (kind === 'transport' && !place) { placeRef.current?.fail('Enter a city, airport or area.'); return; }
    if (!whenOk()) return;
    const details: CartData = { ...data, adults, children };
    delete details.type;
    if (kind === 'hotel') Object.assign(details, { rooms: pax.rooms || 1, stars: 'Any' });
    if (kind === 'flight') Object.assign(details, { cabin: 'Economy', trip });
    if (kind === 'cruise') details.cabin = 'Ocean view';
    if (kind === 'insurance') details.plan = 'Standard cover';
    actions.addAndShow(kind, details);
  };

  /* ---------- Layout pieces ---------- */
  const hint = (icon: IconName, text: ReactNode) => <p className="search-form__hint"><Icon name={icon} /><span>{text}</span></p>;
  const addBtn = <button type="submit" className="btn btn--primary btn--lg search-form__submit"><Icon name="bagPlus" /> Add to Travel Cart</button>;
  const paxField = (label: string, noun?: string) => <PaxPicker ref={paxRef} value={pax} onChange={setPax} label={label} noun={noun} />;
  const whenField = (props: Partial<Parameters<typeof WhenPicker>[0]> & { label: string }) => (
    <WhenPicker ref={whenRef} state={when} onChange={setWhen} modes={modes} name={`sw-${tab}`} {...props} />
  );
  const placeField = (label: string, source: 'places' | 'airports' | 'countries', placeholder: string, icon?: IconName) => (
    <PlaceField ref={placeRef} source={source} value={place} onChange={setPlace} label={label} placeholder={placeholder} icon={icon} />
  );

  const typeField = (
    <div className="field trip-type" role="radiogroup" aria-labelledby="sw-type-l">
      <span className="field__label" id="sw-type-l"><Icon name="compass" />Trip type</span>
      <div className="seg seg--type">
        <label className="seg__opt"><input type="radio" name="sw-type" value="international" checked={type === 'international'} onChange={() => onType('international')} /><span><Icon name="globe" />International</span></label>
        <label className="seg__opt"><input type="radio" name="sw-type" value="domestic" checked={type === 'domestic'} onChange={() => onType('domestic')} /><span><Icon name="sun" />Domestic</span></label>
      </div>
      <span className="trip-type__help">{typeHelp}</span>
    </div>
  );
  const tripField = (
    <div className="field trip-type" role="radiogroup" aria-labelledby="sw-trip-l">
      <span className="field__label" id="sw-trip-l"><Icon name="plane" />Flight</span>
      <div className="seg seg--type">
        {([['return', 'Round trip'], ['oneway', 'One way'], ['multi', 'Multi-city']] as const).map(([v, l]) => (
          <label className="seg__opt" key={v}><input type="radio" name="sw-trip" value={v} checked={trip === v} onChange={() => onTrip(v)} /><span>{l}</span></label>
        ))}
      </div>
      <span className="trip-type__help">{trip === 'multi' ? `Up to ${MAX_LEGS} flights, quoted together as one itinerary` : 'Airfare only, to any airport in the world'}</span>
    </div>
  );

  let cols = 3, top: ReactNode = null, body: ReactNode = null, cta: ReactNode = addBtn, foot: ReactNode = null, multi = false;
  switch (tab) {
    case 'tours':
      top = typeField;
      body = (
        <>
          <SelectField id="sw-dest" label="Destination" icon="pin" value={dest} onChange={setDest}><DestOptions type={type} counts /></SelectField>
          {whenField({ label: 'Travel dates', months: tourMonths, suggest: tourSuggest, placeholder: 'Any dates', datesHelp: 'Dates that do not match a scheduled departure are quoted as a custom trip.', monthHelp: 'Months with scheduled departures. Prefer another month? Build a custom trip.' })}
          {paxField('Travelers')}
        </>
      );
      cta = <button type="submit" className="btn btn--primary btn--lg search-form__submit"><Icon name="search" /> Search packages</button>;
      foot = <>{hint('sparkles', 'Pick a destination and the dates follow its departures.')}<Alt onClick={gotoCustom} icon="sparkles" strong="No package fits?" text="Build a custom trip" /></>;
      break;
    case 'custom':
      top = <InclPicker ref={inclRef} compact legend="What should we include?" value={incl} onChange={setIncl} onSingle={onSingle} />;
      body = <>{placeField('Where to?', 'places', 'City, country, or several')}{whenField({ label: 'Travel dates', placeholder: 'Any dates' })}{paxField('Travelers')}</>;
      cta = <button type="submit" className="btn btn--primary btn--lg search-form__submit"><Icon name="sparkles" /> Plan my trip</button>;
      foot = hint('headset', 'Pick at least 2 things. Next you can add pace, hotel class, budget and notes. A consultant designs the trip and quotes it; nothing is booked.');
      break;
    case 'visa':
      body = (
        <>
          <SelectField id="sw-visa" label="Visa for" icon="passport" value={select} onChange={setSelect} options={visaOptions().map(v => ({ value: v.id, label: v.name }))} />
          {whenField({ label: 'Travel dates', retOptional: true, placeholder: 'Not decided yet', datesHelp: 'Not sure yet? Leave the dates empty. Your consultant plans the application around them later.' })}
          {paxField('Applicants', 'applicant')}
        </>
      );
      foot = <>{hint('passport', <>Want to see the documents first? <Link href={getVisaService(select)?.path || '/visa'}>Check the requirements and apply online</Link>.</>)}<Alt onClick={() => openMulti('visa')} icon="plus" strong="Add another country" text="for a multi-country trip" /></>;
      break;
    case 'flights':
      top = tripField;
      if (trip === 'multi') {
        cols = 2; multi = true;
        body = (
          <>
            <div className="leg-rows">
              <ol className="multi-rows">
                {legs.map((l, i) => {
                  const prev = i ? legs[i - 1].depart : '';
                  const err = legErr?.key === l.key ? legErr.msg : '';
                  return (
                    <li className="multi-row multi-row--flight" key={l.key} data-leg={l.key}>
                      <span className="multi-row__n" aria-hidden="true">{i + 1}</span>
                      <PlaceField ref={legRef(l.key, 'from')} source="airports" icon="plane" label="From" placeholder="City, airport or code" value={l.origin || ''} onChange={v => setLeg(l.key, { origin: v })} />
                      <PlaceField ref={legRef(l.key, 'to')} source="airports" icon="pin" label="To" placeholder="City, airport or code" value={l.to || ''} onChange={v => setLeg(l.key, { to: v })} />
                      <div className={`field${err ? ' is-invalid' : ''}`}>
                        <label className="field__label" htmlFor={`sw-leg-d-${l.key}`}>Date</label>
                        <input ref={legRef(l.key, 'date')} className="input" type="date" id={`sw-leg-d-${l.key}`} min={prev || today} value={l.depart || ''}
                          aria-invalid={err ? true : undefined} onChange={e => setLeg(l.key, { depart: e.target.value })} />
                        <span className="field__error" aria-live="polite">{err}</span>
                      </div>
                      <button type="button" className="icon-btn multi-row__rm" aria-label={`Remove flight ${i + 1}`} disabled={legs.length <= 2} onClick={() => removeLeg(l.key)}><Icon name="trash" /></button>
                    </li>
                  );
                })}
              </ol>
              <button type="button" className="btn btn--ghost btn--sm leg-rows__add" data-leg-add disabled={legs.length >= MAX_LEGS} onClick={addLeg}><Icon name="plus" /> Add another flight</button>
            </div>
            <SelectField id="sw-cabin" label="Cabin" icon="plane" value={select} onChange={setSelect} options={C.cabins} />
            {paxField('Passengers', 'passenger')}
          </>
        );
        foot = hint('headset', `Add each flight in order, up to ${MAX_LEGS}; the next one starts where the last one landed. Type a city, a country or a 3-letter code.`);
      } else {
        cols = 4;
        body = (
          <>
            <PlaceField source="airports" icon="plane" label="From" placeholder="City, airport or code" value={place} onChange={setPlace} />
            <PlaceField ref={placeRef} source="airports" icon="pin" label="To" placeholder="City, airport or code" value={to} onChange={setTo} />
            {whenField({ label: 'Dates', oneWay, placeholder: 'Add dates', validation: { requireDepart: true, requireRet: true } })}
            {paxField('Passengers', 'passenger')}
          </>
        );
        foot = hint('headset', 'Type a city, a country or a 3-letter code such as NRT. Flying to several cities? Choose Multi-city.');
      }
      break;
    case 'hotels':
      body = (
        <>
          {placeField('Destination', 'places', 'City or area')}
          {whenField({ label: 'Check-in – check-out', labels: { depart: 'Check-in', ret: 'Check-out' }, placeholder: 'Add dates', validation: { retLabel: 'Check-out', departLabel: 'check-in' } })}
          {paxField('Guests and rooms', 'guest')}
        </>
      );
      foot = <>{hint('bed', 'Hotel class and preferences are set in your cart.')}<Alt onClick={() => openMulti('hotel')} icon="plus" strong="Add another city" text="for a multi-city stay" /></>;
      break;
    case 'transport':
      cols = 4;
      body = (
        <>
          <SelectField id="sw-tsvc" label="Service" icon="car" value={select} onChange={setSelect} options={C.transportServices.map(t => ({ value: t.id, label: t.label }))} />
          {placeField('Pick-up city or airport', 'places', 'City, airport or area')}
          {whenField({ label: 'Dates', labels: transport?.labels, oneWay, placeholder: 'Add a date' })}
          {paxField('Passengers', 'passenger')}
        </>
      );
      foot = <>{hint('car', 'Transfers, chauffeured cars, self-drive rentals and group coaches, anywhere you travel.')}<Alt onClick={() => openMulti('transport')} icon="plus" strong="Add another" text="transfer or car" /></>;
      break;
    case 'cruises':
      body = (
        <>
          <SelectField id="sw-region" label="Cruise region" icon="ship" value={select} onChange={setSelect} options={C.cruiseRegions} />
          {whenField({ label: 'Sailing dates', placeholder: 'Flexible', labels: { depart: 'Sail from', ret: 'Back by' } })}
          {paxField('Guests', 'guest')}
        </>
      );
      foot = hint('ship', 'Cruise fares are quoted by your consultant, with pre- and post-cruise plans.');
      break;
    case 'insurance':
      body = <>{placeField('Destination', 'countries', 'Country or region', 'globe')}{whenField({ label: 'Travel dates', placeholder: 'Add dates' })}{paxField('Travelers')}</>;
      foot = hint('shield', 'Cover is explained in plain language before you buy. Choose standard or comprehensive in your cart.');
      break;
    case 'corporate':
      body = <>{placeField('Destination', 'places', 'City, or several cities')}{whenField({ label: 'Travel dates', placeholder: 'Not decided yet' })}{paxField('Delegates', 'delegate')}</>;
      cta = <button type="submit" className="btn btn--dark btn--lg search-form__submit"><Icon name="briefcase" /> Request a proposal</button>;
      foot = hint('briefcase', 'Corporate and group travel gets a dedicated consultant and a written proposal.');
      break;
  }

  return (
    <form ref={formRef} className={`search-form search-form--${tab}${top ? ' has-type' : ''}${multi ? ' search-form--multi' : ''}`}
      style={{ '--cols': cols } as React.CSSProperties} noValidate onSubmit={onSubmit}>
      {top}{body}{cta}
      <div className="search-form__foot">{foot}</div>
    </form>
  );
}
