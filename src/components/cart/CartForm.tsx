'use client';
/* Add / edit form for every Travel Cart item kind (one modal for all). Inside the
   modal nothing pops over other fields: dates and travelers are inline, and only
   the place search opens a list. */
import { useRouter } from 'next/navigation';
import { useRef, useState, type FormEvent } from 'react';
import { DepartureList, initialDeparture, readDeparture, type DepartureValue } from '@/components/forms/DepartureList';
import { InclPicker } from '@/components/forms/InclPicker';
import { PaxPicker } from '@/components/forms/PaxPicker';
import { PlaceField, type PlaceHandle } from '@/components/forms/PlaceField';
import { SelectField } from '@/components/forms/SelectField';
import type { FieldHandle } from '@/components/forms/types';
import { WhenPicker, type WhenHandle } from '@/components/forms/WhenPicker';
import { useActions } from '@/components/providers/ActionsProvider';
import { useCart } from '@/components/providers/CartProvider';
import { useModal } from '@/components/providers/ModalProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { useToday } from '@/components/providers/TodayProvider';
import { Icon } from '@/components/ui/Icon';
import { cartCatalog as C } from '@/data/cart-catalog';
import { getDestination, getPackage, getTransport, visaOptions } from '@/lib/catalog';
import { NOUN } from '@/lib/cart/describe';
import type { CartData } from '@/lib/cart/types';
import { addDays } from '@/lib/dates';
import { fmtPHP } from '@/lib/format';
import type { SingleRoute } from '@/lib/includes';
import { paxToData, toPax, type Pax } from '@/lib/pax';
import { pickWhen, whenStateFrom, whenValueOf, type WhenMode, type WhenState, type WhenValidateOptions } from '@/lib/when';
import type { CartKind } from '@/types';

export interface CartFormProps {
  kind: CartKind;
  /** Edit this cart item. */
  uid?: string;
  /** Pre-filled values for a new item. */
  values?: CartData;
  /** This form replaces an existing item (a multi-city flight switched back to one flight). */
  replaceUid?: string;
}

const s = (v: unknown) => (v == null ? '' : String(v));
// Legacy items stored a destination id where a place name is expected now
const asPlace = (v?: unknown) => { const d = getDestination(s(v)); return d ? (d.type === 'domestic' ? `${d.name}, Philippines` : d.country) : v === 'other' ? '' : s(v); };
const asAirport = (v?: unknown) => getDestination(s(v))?.airport || (v === 'other' ? '' : s(v));
const BUDGETS = ['', 'Under ₱30,000', '₱30,000 – ₱60,000', '₱60,000 – ₱100,000', 'Over ₱100,000'];

const WHEN_MODES: Partial<Record<CartKind, WhenMode[]>> = {
  visa: ['dates', 'month'], flight: ['dates'], hotel: ['dates'], transport: ['dates'], cruise: ['month', 'dates', 'flex'], insurance: ['dates'], custom: ['dates', 'month', 'flex'],
};

function initialWhen(kind: CartKind, v: CartData): WhenState {
  const modes = WHEN_MODES[kind] || ['dates'];
  if (kind === 'hotel') {
    const inD = s(v.depart || v.checkin), outD = s(v.ret) || (v.checkin && v.nights ? addDays(s(v.checkin), +v.nights) : '');
    return whenStateFrom(pickWhen({ when: inD ? 'dates' : '', depart: inD, ret: outD }), modes);
  }
  if (kind === 'transport') {
    const dep = s(v.depart || v.date);
    return whenStateFrom(pickWhen({ when: dep ? 'dates' : '', depart: dep, ret: v.ret }), modes);
  }
  return whenStateFrom(pickWhen(v), modes);
}

export function CartForm({ kind, uid, values, replaceUid }: CartFormProps) {
  const { store } = useCart();
  const modal = useModal();
  const toast = useToast();
  const actions = useActions();
  const router = useRouter();
  const today = useToday();
  const item = uid ? store.get(uid) : undefined;
  const v: CartData = item ? { ...item.d } : { ...(values || {}) };
  const target = item ? item.uid : replaceUid;
  const pkg = kind === 'package' ? getPackage(item?.ref) : undefined;

  const [f, setF] = useState(() => ({
    country: s(v.country) || visaOptions()[0].id,
    trip: v.trip === 'oneway' ? 'oneway' : 'return',
    origin: s(v.origin) || 'MNL',
    to: asAirport(v.to),
    cabin: s(v.cabin) || (kind === 'cruise' ? 'Ocean view' : 'Economy'),
    city: s(v.city) || asPlace(v.dest),
    stars: s(v.stars) || 'Any',
    service: getTransport(s(v.service)).id,
    place: s(v.place) || asPlace(v.dest),
    region: s(v.region) || 'Asia & Japan',
    dest: asPlace(v.dest),
    plan: s(v.plan) || 'Standard cover',
    where: s(v.where),
    style: s(v.style) || 'Balanced',
    budget: s(v.budget),
    notes: s(v.notes),
  }));
  const set = (k: keyof typeof f, val: string) => setF(x => ({ ...x, [k]: val }));
  const [pax, setPax] = useState<Pax>(() => toPax({ adults: +(v.adults ?? 0) || (kind === 'visa' ? 1 : 2), children: +(v.children ?? 0) || 0, group: v.group, rooms: v.rooms }, kind === 'hotel'));
  const [when, setWhen] = useState<WhenState>(() => initialWhen(kind, v));
  const [dep, setDep] = useState<DepartureValue | null>(() => (pkg ? initialDeparture(pkg, { date: s(v.date), ret: s(v.ret), custom: !!v.custom }, today) : null));
  const [incl, setIncl] = useState<string[]>(() => ([] as string[]).concat(v.incl || []));

  const paxRef = useRef<FieldHandle>(null);
  const whenRef = useRef<WhenHandle>(null);
  const depRef = useRef<FieldHandle>(null);
  const inclRef = useRef<FieldHandle>(null);
  const placeRef = useRef<PlaceHandle>(null);

  const transport = getTransport(f.service);
  const oneWay = kind === 'flight' ? f.trip === 'oneway' : kind === 'transport' ? transport.dates === 'single' : false;
  const whenValue = whenValueOf(when, { oneWay });

  const switchToMulti = () => {
    actions.openCartMulti('flight', {
      rows: [{ origin: f.origin, to: f.to, depart: whenValue.depart }, { origin: f.to, depart: whenValue.ret }],
      adults: pax.adults, children: pax.children, group: pax.group ? '1' : '', cabin: f.cabin, replaceUid: target,
    });
  };

  const onSingle = (_id: string, x: SingleRoute) => {
    if (!x.kind) { modal.close(); router.push('/explore'); return; }
    const place = f.where || '';
    const carry = { ...paxToData(pax), when: whenValue.when, depart: whenValue.depart, ret: whenValue.ret, month: whenValue.month };
    // Swap the form in place (closing and reopening would race the close animation)
    actions.openCartForm(x.kind, { values: { ...carry, service: x.service, place, city: place, dest: place.split(',').pop()!.trim() } });
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (kind === 'custom' && !inclRef.current?.validate()) return;
    if (kind === 'flight' && !f.to) { placeRef.current?.fail('Enter where you are flying to.'); return; }
    if (kind === 'hotel' && !f.city) { placeRef.current?.fail('Enter a city or area.'); return; }
    if (kind === 'transport' && !f.place) { placeRef.current?.fail('Enter a city, airport or area.'); return; }
    if (kind === 'package' && !depRef.current?.validate()) return;
    if (whenRef.current && !whenRef.current.validate()) return;
    if (!paxRef.current?.validate()) return;

    const data: CartData = { ...paxToData(pax) };
    if (kind !== 'package') Object.assign(data, whenValue);
    switch (kind) {
      case 'package': Object.assign(data, readDeparture(pkg!, dep!)); break;
      case 'visa': data.country = f.country; break;
      case 'flight': Object.assign(data, { trip: f.trip, origin: f.origin, to: f.to, cabin: f.cabin, legs: null }); break;
      case 'hotel': Object.assign(data, { city: f.city, stars: f.stars }); break;
      case 'transport': Object.assign(data, { service: f.service, place: f.place }); break;
      case 'cruise': Object.assign(data, { region: f.region, cabin: f.cabin }); break;
      case 'insurance': Object.assign(data, { dest: f.dest, plan: f.plan }); break;
      case 'custom': Object.assign(data, { incl, where: f.where, style: f.style, stars: f.stars, budget: f.budget, notes: f.notes }); break;
    }
    data.adults = +(data.adults ?? 0) || 1;
    data.children = +(data.children ?? 0) || 0;
    // Older items kept other field names; clear them so the new ones win
    const legacy: CartData = kind === 'hotel' ? { dest: '', checkin: '', nights: '' } : kind === 'transport' ? { dest: '', date: '' } : {};
    modal.close();
    if (target) { store.update(target, { ...legacy, ...data }); toast('Cart updated.'); }
    else setTimeout(() => actions.addAndShow(kind, data), 280);
  };

  const P = (label: string) => (
    <PaxPicker ref={paxRef} inline label={label} value={pax} onChange={setPax} noun={NOUN[kind]} />
  );
  const W = (props: { label: string; labels?: { depart?: string; ret?: string }; retOptional?: boolean; datesHelp?: string; validation?: WhenValidateOptions }) => (
    <WhenPicker ref={whenRef} inline state={when} onChange={setWhen} modes={WHEN_MODES[kind]} oneWay={oneWay} name="cf-when" {...props} />
  );

  let fields: React.ReactNode = null;
  switch (kind) {
    case 'package':
      fields = <>
        <div className="field--full">{pkg && dep && <DepartureList ref={depRef} pkg={pkg} value={dep} onChange={setDep} name="cf-dep" />}</div>
        {P('Travelers')}
      </>;
      break;
    case 'visa':
      fields = <>
        <SelectField id="cf-country" label="Visa for" icon="passport" value={f.country} onChange={x => set('country', x)}
          options={visaOptions().map(x => ({ value: x.id, label: `${x.name}${x.fee ? ` · ${fmtPHP(x.fee)} each` : ' · fee quoted'}` }))} />
        {W({ label: 'Travel dates', retOptional: true, datesHelp: 'Not sure yet? Leave the dates empty and decide with your consultant.' })}
        {P('Applicants')}
      </>;
      break;
    case 'flight':
      fields = <>
        <div className="field field--full trip-type" role="radiogroup" aria-labelledby="cf-trip-l">
          <span className="field__label" id="cf-trip-l">Flight</span>
          <div className="seg seg--type">
            <label className="seg__opt"><input type="radio" name="trip" value="return" checked={f.trip === 'return'} onChange={() => set('trip', 'return')} /><span>Round trip</span></label>
            <label className="seg__opt"><input type="radio" name="trip" value="oneway" checked={f.trip === 'oneway'} onChange={() => set('trip', 'oneway')} /><span>One way</span></label>
            <label className="seg__opt"><input type="radio" name="trip" value="multi" checked={false} onChange={switchToMulti} /><span>Multi-city</span></label>
          </div>
        </div>
        <PlaceField source="airports" label="From" icon="plane" value={f.origin} onChange={x => set('origin', x)} placeholder="City, airport or code" />
        <PlaceField ref={placeRef} source="airports" label="To" value={f.to} onChange={x => set('to', x)} placeholder="City, airport or code" />
        {W({ label: 'Dates', validation: { requireDepart: true, requireRet: true } })}
        <SelectField id="cf-cabin" label="Cabin" icon="plane" value={f.cabin} onChange={x => set('cabin', x)} options={C.cabins} />
        {P('Passengers')}
      </>;
      break;
    case 'hotel':
      fields = <>
        <PlaceField ref={placeRef} source="places" label="Destination" value={f.city} onChange={x => set('city', x)} placeholder="City or area" />
        <SelectField id="cf-stars" label="Hotel class" icon="star" value={f.stars} onChange={x => set('stars', x)} options={C.hotelClass} />
        {W({ label: 'Stay', labels: { depart: 'Check-in', ret: 'Check-out' }, validation: { retLabel: 'Check-out', departLabel: 'check-in' } })}
        <PaxPicker ref={paxRef} inline label="Guests and rooms" value={pax} onChange={setPax} noun={NOUN.hotel} />
      </>;
      break;
    case 'transport':
      fields = <>
        <SelectField id="cf-service" label="Service" icon="car" value={f.service} onChange={x => set('service', x)}
          options={C.transportServices.map(t => ({ value: t.id, label: t.label }))} />
        <PlaceField ref={placeRef} source="places" label="Pick-up city or airport" value={f.place} onChange={x => set('place', x)} placeholder="City, airport or area" />
        {W({ label: 'Dates', labels: transport.labels })}
        <p className="field--full cart-form__note"><Icon name="info" /><span>{transport.blurb}</span></p>
        {P('Passengers')}
      </>;
      break;
    case 'cruise':
      fields = <>
        <SelectField id="cf-region" label="Cruise region" icon="ship" value={f.region} onChange={x => set('region', x)} options={C.cruiseRegions} />
        <SelectField id="cf-cabin" label="Cabin" icon="bed" value={f.cabin} onChange={x => set('cabin', x)} options={C.cruiseCabins} />
        {W({ label: 'Sailing dates', labels: { depart: 'Sail from', ret: 'Back by' } })}
        {P('Guests')}
      </>;
      break;
    case 'insurance':
      fields = <>
        <PlaceField source="countries" label="Destination" icon="globe" value={f.dest} onChange={x => set('dest', x)} placeholder="Country or region" />
        <SelectField id="cf-plan" label="Plan" icon="shield" value={f.plan} onChange={x => set('plan', x)} options={C.insurancePlans} />
        {W({ label: 'Travel dates' })}
        {P('Travelers')}
      </>;
      break;
    case 'custom':
      fields = <>
        <InclPicker ref={inclRef} value={incl} onChange={setIncl} onSingle={onSingle} />
        <PlaceField source="places" label="Where do you want to go?" value={f.where} onChange={x => set('where', x)} placeholder="A city, a country, or several" full
          help="Not sure yet? Leave it empty and your consultant suggests places." />
        {W({ label: 'When' })}
        {P('Travelers')}
        <SelectField id="cf-style" label="Pace" icon="clock" value={f.style} onChange={x => set('style', x)} options={C.travelStyles} />
        <SelectField id="cf-stars" label="Hotel class" icon="star" value={f.stars} onChange={x => set('stars', x)} options={C.hotelClass} />
        <SelectField id="cf-budget" label="Budget per person (optional)" icon="wallet" full value={f.budget} onChange={x => set('budget', x)}
          options={BUDGETS.map(b => ({ value: b, label: b || 'Prefer not to say' }))} />
        <div className="field field--full">
          <label className="field__label" htmlFor="cf-notes">Anything else?</label>
          <textarea className="textarea" id="cf-notes" name="notes" placeholder="Must-see places, activities, a birthday or honeymoon, dietary needs…"
            value={f.notes} onChange={e => set('notes', e.target.value)} />
        </div>
      </>;
      break;
  }

  return (
    <form className={`cart-form cart-form--${kind}`} noValidate onSubmit={submit}>
      <div className="form-grid">{fields}</div>
      <div className="cart-form__foot">
        <p className="small muted"><Icon name="info" /><span>
          {kind === 'visa' ? 'Service fees are shown where they apply. ' : ''}
          {kind === 'custom' ? 'A consultant designs the trip and sends one quotation. ' : ''}
          {item ? 'Changes update your cart straight away.' : 'Prices you do not see here are quoted by your consultant.'}
        </span></p>
        <div className="cluster">
          <button type="button" className="btn btn--ghost" onClick={modal.close}>Cancel</button>
          <button type="submit" className="btn btn--primary">
            {target ? 'Save changes' : <><Icon name="bagPlus" /> {kind === 'custom' ? 'Add custom trip to cart' : 'Add to Travel Cart'}</>}
          </button>
        </div>
      </div>
    </form>
  );
}
