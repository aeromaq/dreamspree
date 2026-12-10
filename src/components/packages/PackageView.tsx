'use client';
/* Package detail: header, gallery, information tabs, booking panel and mobile bar.
   The booking selection (departure + travelers) starts from the search that led here
   (?adults=&depart=&month=…), or from the Travel Cart if the package is already in it. */
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { DepartureList, initialDeparture, readDeparture, type DepartureValue } from '@/components/forms/DepartureList';
import { PaxPicker } from '@/components/forms/PaxPicker';
import type { FieldHandle } from '@/components/forms/types';
import { Icon } from '@/components/ui/Icon';
import { Picture } from '@/components/ui/Picture';
import { useActions } from '@/components/providers/ActionsProvider';
import { useCart } from '@/components/providers/CartProvider';
import { useModal } from '@/components/providers/ModalProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { useToday } from '@/components/providers/TodayProvider';
import { useShare } from '@/hooks/useShare';
import { departuresFor, getDestination, getPackage, keyInclusions, placeLabel } from '@/lib/catalog';
import { addDays, daysBetween } from '@/lib/dates';
import { fmtDate, fmtPHP, fmtRange } from '@/lib/format';
import { imageKey } from '@/lib/images';
import { motion } from '@/lib/motion';
import { GROUP_MAX, PAX_MAX, paxLabel, type Pax } from '@/lib/pax';
import type { TravelPackage } from '@/types';
import { Lightbox } from './Lightbox';
import { PackageTabs } from './PackageTabs';

type Query = Record<string, string | undefined>;
const clamp = (v: unknown, lo: number, hi: number, dflt: number) => Math.min(hi, Math.max(lo, parseInt(String(v ?? ''), 10) || dflt));

/** Initial selection from the search (a departure within 3 days is picked; other dates become a custom trip). */
function selectionFromQuery(p: TravelPackage, q: Query, today: string) {
  const deps = departuresFor(p, today);
  const sel = {
    adults: clamp(q.adults || q.pax, 1, GROUP_MAX, 2), children: clamp(q.children, 0, PAX_MAX, 0), group: q.group === '1',
    date: deps[0]?.date || '', ret: deps[0]?.ret || '', custom: !deps.length,
  };
  const depart = q.depart || q.date, month = q.month;
  if (depart) {
    const m = deps.find(x => Math.abs(daysBetween(x.date, depart)) <= 3);
    Object.assign(sel, m ? { date: m.date, ret: m.ret, custom: false } : { date: depart, ret: q.ret || addDays(depart, p.duration.nights), custom: true });
  } else if (month) {
    const m = deps.find(x => x.date.startsWith(month));
    if (m) Object.assign(sel, { date: m.date, ret: m.ret, custom: false });
  }
  return sel;
}
const toPaxSel = (s: { adults: number; children: number; group: boolean }): Pax =>
  s.group || s.adults + s.children > PAX_MAX ? { adults: Math.max(13, Math.min(GROUP_MAX, s.adults + s.children)), children: 0, group: true } : { adults: s.adults, children: s.children, group: false };

/** Reads the URL query (inside a Suspense boundary, as useSearchParams requires). */
export function PackageViewWithQuery({ id }: { id: string }) {
  const sp = useSearchParams();
  const q: Query = Object.fromEntries(sp.entries());
  return <PackageView id={id} query={q} />;
}

/** `pkg` shows a package that is not in the published catalogue (the admin's Preview). */
export function PackageView({ id, query, pkg }: { id: string; query: Query; pkg?: TravelPackage }) {
  const p = (pkg ?? getPackage(id)) as TravelPackage;
  const dest = getDestination(p.destinationId)!;
  const today = useToday();
  const deps = departuresFor(p, today);
  const { store, hydrated, items, openDrawer } = useCart();
  const actions = useActions();
  const modal = useModal();
  const toast = useToast();
  const share = useShare();

  const [initial] = useState(() => selectionFromQuery(p, query, today));
  const [dep, setDep] = useState<DepartureValue>(() => initialDeparture(p, initial, today));
  const [pax, setPax] = useState<Pax>(() => toPaxSel(initial));
  const depRef = useRef<FieldHandle>(null);
  const paxRef = useRef<FieldHandle>(null);
  const depBox = useRef<HTMLDivElement>(null);
  const totalRef = useRef<HTMLSpanElement>(null);
  const panelRef = useRef<HTMLElement>(null);

  // Already in the Travel Cart: start from what the traveler chose last time
  const appliedCart = useRef(false);
  useEffect(() => {
    if (!hydrated || appliedCart.current) return;
    appliedCart.current = true;
    const it = store.findPackage(p.id);
    if (!it) return;
    const d = it.d || {};
    const s = { adults: clamp(d.adults, 1, GROUP_MAX, 2), children: clamp(d.children, 0, PAX_MAX, 0), group: d.group === '1' || d.group === true };
    /* eslint-disable react-hooks/set-state-in-effect -- one-off restore from localStorage after hydration */
    setPax(toPaxSel(s));
    if (d.date) {
      const date = String(d.date);
      const m = !d.custom && deps.find(x => x.date === date);
      setDep(initialDeparture(p, m ? { date: m.date, ret: m.ret, custom: false } : { date, ret: String(d.ret || addDays(date, p.duration.nights)), custom: true }, today));
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [hydrated, store, p, deps, today]);

  // /packages/x#booking scrolls to the booking panel
  useEffect(() => {
    if (window.location.hash !== '#booking') return;
    const t = setTimeout(() => panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 200);
    return () => clearTimeout(t);
  }, []);

  // The mobile booking bar needs room at the bottom of the page
  useEffect(() => {
    document.body.classList.add('has-mobile-bar');
    return () => document.body.classList.remove('has-mobile-bar');
  }, []);

  const inCart = hydrated && items.some(i => i.kind === 'package' && i.ref === p.id);
  const sel = readDeparture(p, dep);
  const custom = sel.custom, group = pax.group;
  const aSub = pax.adults * p.priceFrom, cSub = pax.children * p.priceFrom * p.childRate, total = aSub + cSub;
  const noPrice = custom || group;

  // Animate the estimate when travelers change
  const lastPax = useRef(pax);
  useEffect(() => {
    if (lastPax.current === pax) return;
    lastPax.current = pax;
    if (!noPrice) motion.countTo(totalRef.current, total, fmtPHP);
  }, [pax, noPrice, total]);

  const dateLabel = () => (sel.date ? `${fmtRange(sel.date, sel.ret)}${sel.custom ? ' (custom trip)' : ''}` : 'Dates to be confirmed');
  const validate = () => {
    if (depRef.current && !depRef.current.validate()) { depBox.current?.scrollIntoView({ block: 'center', behavior: 'smooth' }); return false; }
    return !paxRef.current || paxRef.current.validate();
  };

  /* Add to Travel Cart with the chosen date and group (or update it if already there) */
  const addToCart = () => {
    if (!validate()) return;
    const d = { ...sel, adults: pax.adults, children: pax.children, group: pax.group ? '1' : '' };
    const existing = store.findPackage(p.id);
    if (existing) { store.update(existing.uid, d); openDrawer(); toast('Travel Cart updated with your dates and group.'); }
    else actions.addAndShow('package', d, p.id);
  };

  const requestBooking = () => {
    if (!validate()) return;
    const who = paxLabel(pax.adults, pax.children, 'traveler', undefined, pax.group);
    actions.openEnquiry({
      service: 'booking', destination: p.destination, travelers: pax.adults + pax.children, date: sel.date,
      summary: [
        { label: 'Package', value: p.title },
        { label: 'Departure', value: dateLabel() },
        { label: 'Travelers', value: who },
        { label: noPrice ? 'Price' : 'Estimated total (sample)', value: noPrice ? 'Quoted by your consultant' : fmtPHP(total), total: true },
      ],
      title: 'Request a quotation for this package',
      subtitle: 'A consultant checks availability and confirms the final price. Nothing is charged and no reservation is made on this prototype.',
      cta: 'Send quotation request',
      message: `Quotation request for “${p.title}”, departing ${dateLabel()}, ${who.toLowerCase()}.`,
    });
  };

  const openLightbox = (i: number) => modal.open(<Lightbox p={p} start={i} />, { title: p.destination, subtitle: p.title, large: true });

  const visaBadge = p.type === 'domestic'
    ? <span className="badge badge--lime"><Icon name="sun" />No visa needed</span>
    : dest.visa === 'required'
      ? <span className="badge badge--info"><Icon name="passport" />Visa assistance included</span>
      : <span className="badge badge--info"><Icon name="check" />{dest.visa === 'visa-free' ? 'Visa-free entry' : 'Entry rules checked'}</span>;

  return (
    <>
      <div className="container">
        <ol className="breadcrumbs" aria-label="Breadcrumb">
          <li><Link href="/">Home</Link></li><li><Link href="/explore">Packages</Link></li>
          <li><Link href={`/explore?dest=${p.destinationId}`}>{p.destination}</Link></li><li aria-current="page">{p.title}</li>
        </ol>
        <div className="pkg-head">
          <div>
            <div className="cluster" style={{ gap: 6, marginBottom: '.75rem' }}>
              <span className="badge badge--ocean">{p.category}</span>
              <span className="badge">{p.type === 'domestic' ? 'Domestic' : 'International'}</span>
              {visaBadge}
              <span className="badge badge--demo">Sample package</span>
            </div>
            <h1 className="display">{p.title}</h1>
            <div className="pkg-head__meta">
              <span><Icon name="pin" />{placeLabel(p)}</span>
              <span><Icon name="clock" />{p.duration.days} days, {p.duration.nights} nights</span>
              <span><Icon name="users" />{p.groupSize}</span>
              <span><Icon name="calendar" />{deps.length ? `Next sample departure ${fmtRange(deps[0].date, deps[0].ret)}` : 'Dates on request'}</span>
              {p.validUntil ? <span><Icon name="history" />Valid until {fmtDate(p.validUntil)}</span> : null}
            </div>
            <div className="pkg-head__price"><span className="price">{fmtPHP(p.priceFrom)}</span><small>per person, from · sample price</small></div>
            <div className="cluster" style={{ gap: 5, marginTop: '.5rem' }}>
              {keyInclusions(p).map(i => <span key={i} className="badge badge--teal"><Icon name="check" />{i}</span>)}
            </div>
          </div>
          <div className="pkg-head__actions">
            <button type="button" className="btn btn--ghost" onClick={() => share(p.title, window.location.href)}><Icon name="share" /> Share</button>
            <button type="button" className="btn btn--ghost" onClick={addToCart}><Icon name={inCart ? 'bagCheck' : 'bagPlus'} /> <span>{inCart ? 'In your cart' : 'Add to cart'}</span></button>
            <a className="btn btn--primary" href="#booking">Choose dates <Icon name="arrowRight" className="arrow" /></a>
          </div>
        </div>
        <div className="gallery" aria-label="Photo gallery">
          {p.images.slice(0, 5).map((im, i) => (
            <button key={imageKey(im) + i} type="button" className="gallery__item" aria-label={`Open photo ${i + 1} of ${p.images.length}`} onClick={() => openLightbox(i)}>
              <Picture id={im} alt={`${p.destination} photo ${i + 1}`} w={i === 0 ? 1000 : 600} h={i === 0 ? 760 : 400} label={p.destination} eager={i === 0} />
              {i === 4 || (i === p.images.length - 1 && i < 4) ? <span className="badge badge--glass gallery__more"><Icon name="image" />{p.images.length} photos</span> : null}
            </button>
          ))}
        </div>
      </div>

      <div className="container">
        <div className="pkg-layout">
          <div className="pkg-main"><PackageTabs p={p} dest={dest} /></div>
          <aside className="booking" id="booking" ref={panelRef} aria-label="Booking request panel">
            <div>
              <div className="booking__price"><span className="price">{fmtPHP(p.priceFrom)}</span><small>per person, from</small></div>
              <span className="badge badge--demo">Illustrative sample price</span>
            </div>
            <div ref={depBox}><DepartureList ref={depRef} pkg={p} value={dep} onChange={setDep} name="bk-dep" /></div>
            <PaxPicker ref={paxRef} inline full={false} label="Travelers" value={pax} onChange={setPax}
              childNote={`2 to 11 years · ${Math.round(p.childRate * 100)}% of adult rate (sample)`} />
            <div className="booking__total" aria-live="polite" hidden={noPrice}>
              <div><span>{pax.adults} adult{pax.adults > 1 ? 's' : ''} × {fmtPHP(p.priceFrom)}</span><span>{fmtPHP(aSub)}</span></div>
              <div hidden={!pax.children}><span>{pax.children} child{pax.children > 1 ? 'ren' : ''} × {fmtPHP(p.priceFrom * p.childRate)}</span><span>{fmtPHP(cSub)}</span></div>
              <div className="total"><span>Estimated total</span><span ref={totalRef} data-value={total}>{fmtPHP(total)}</span></div>
            </div>
            <p className="booking__note" hidden={noPrice}><Icon name="info" /><span>Estimate only. Final pricing depends on dates, airfare and room configuration and is confirmed in writing by your consultant. No payment is taken on this prototype.</span></p>
            <p className="booking__note booking__note--request" hidden={!group || custom}><Icon name="users" /><span>Group booking: your consultant quotes group rates for your group size.</span></p>
            <p className="booking__note booking__note--request" hidden={!custom}><Icon name="sparkles" /><span>Custom trip: the sample price applies to scheduled departures only. Your consultant quotes your dates.</span></p>
            <button type="button" className="btn btn--primary btn--lg btn--block" onClick={addToCart}><Icon name={inCart ? 'bagCheck' : 'bagPlus'} /> <span>{inCart ? 'Update Travel Cart' : 'Add to Travel Cart'}</span></button>
            <p className="booking__incart" hidden={!inCart}><Icon name="bagCheck" /><span>In your Travel Cart. <button type="button" className="btn btn--link btn--sm" onClick={() => openDrawer()}>View cart</button></span></p>
            <button type="button" className="btn btn--ghost btn--block" onClick={requestBooking}>Request a quotation for this package only</button>
            <button type="button" className="btn btn--link booking__consult"
              onClick={() => actions.openEnquiry({ service: 'consult', destination: p.destination, title: 'Talk to a consultant about this trip', message: `I am looking at “${p.title}” and have a few questions.` })}>
              <Icon name="headset" /> Talk to a consultant
            </button>
            <ul className="booking__assure">
              <li><Icon name="check" />No payment until a consultant confirms</li>
              <li><Icon name="check" />Add visa, flights or a hotel in your cart</li>
              <li><Icon name="check" />One quotation for the whole trip</li>
            </ul>
          </aside>
        </div>
      </div>

      <div className="mobile-bar" aria-label="Booking summary">
        <div>
          <span className={`price${noPrice ? ' price--request' : ''}`}>{custom ? 'Custom trip' : group ? 'Group rate' : fmtPHP(total)}</span>
          <small>Sample total · <a href="#booking">change dates</a></small>
        </div>
        <button type="button" className="btn btn--primary" onClick={addToCart}><Icon name={inCart ? 'bagCheck' : 'bagPlus'} /> <span>{inCart ? 'Update Travel Cart' : 'Add to Travel Cart'}</span></button>
      </div>
    </>
  );
}
