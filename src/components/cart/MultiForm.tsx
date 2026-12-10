'use client';
/* Several lines at once. Visa (several countries), flights (multi-city), hotels
   (several cities) and transport (several transfers or cars) share one form: a row
   per line, "Add another", and shared traveler counts. Hotels, visas and transport
   add one cart item per row; a multi-city flight is one item with its legs. */
import { useRef, useState, type FormEvent } from 'react';
import { PaxPicker } from '@/components/forms/PaxPicker';
import { PlaceField, type PlaceHandle } from '@/components/forms/PlaceField';
import { SelectField } from '@/components/forms/SelectField';
import type { FieldHandle } from '@/components/forms/types';
import { useActions } from '@/components/providers/ActionsProvider';
import { useCart } from '@/components/providers/CartProvider';
import { useModal } from '@/components/providers/ModalProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { useToday } from '@/components/providers/TodayProvider';
import { Icon } from '@/components/ui/Icon';
import { cartCatalog as C } from '@/data/cart-catalog';
import { getTransport, visaOptions } from '@/lib/catalog';
import type { CartData, FlightLeg } from '@/lib/cart/types';
import { fmtPHP } from '@/lib/format';
import { motion } from '@/lib/motion';
import { paxToData, toPax, type Pax } from '@/lib/pax';

export type MultiKind = 'hotel' | 'transport' | 'visa' | 'flight';
export interface MultiRow { city?: string; depart?: string; ret?: string; stars?: string; service?: string; place?: string; country?: string; origin?: string; to?: string }
type Row = MultiRow & { key: number };
type RowError = { key: number; field: keyof MultiRow; msg: string };

export interface MultiFormProps {
  kind: MultiKind;
  uid?: string;
  rows?: MultiRow[];
  adults?: number; children?: number; group?: string | boolean; rooms?: number; cabin?: string;
  replaceUid?: string;
}

interface MultiConfig {
  title: string; sub: string; add: string; unit: [string, string]; noun: string; paxLabel: string;
  rooms?: boolean; combine?: boolean; min?: number; cabin?: boolean;
  next: (prev: MultiRow) => MultiRow;
}

export const MULTI: Record<MultiKind, MultiConfig> = {
  hotel: { title: 'Hotels in more than one city', sub: 'Add a row for each city. Dates follow on from the previous stay.', add: 'Add another city', unit: ['hotel', 'hotels'], noun: 'guest', paxLabel: 'Guests and rooms (each city)', rooms: true, next: prev => ({ depart: prev.ret }) },
  transport: { title: 'Transfers and cars', sub: 'Add a row for each transfer, hire or rental. Each one is quoted separately.', add: 'Add another transfer or car', unit: ['transport request', 'transport requests'], noun: 'passenger', paxLabel: 'Passengers', next: prev => ({ service: 'airport-transfer', place: prev.place, depart: prev.ret || prev.depart }) },
  visa: { title: 'Visas for more than one country', sub: 'Add a row for each country you need a visa for. Applicants apply to every row.', add: 'Add another country', unit: ['visa request', 'visa requests'], noun: 'applicant', paxLabel: 'Applicants', next: prev => ({ country: prev.country === 'japan' ? 'korea' : 'japan', depart: prev.ret }) },
  flight: { title: 'Multi-city flights', sub: 'Add each flight in order. The next flight starts where the last one landed.', add: 'Add another flight', unit: ['flight', 'flights'], noun: 'passenger', paxLabel: 'Passengers', combine: true, min: 2, cabin: true, next: prev => ({ origin: prev.to }) },
};
const MAX_ROWS = 8;

/** Stable React keys for added rows; only uniqueness matters. */
let rowSeq = 0;
const nextKey = () => ++rowSeq;

export function MultiForm(props: MultiFormProps) {
  const { kind } = props;
  const M = MULTI[kind];
  const { store } = useCart();
  const modal = useModal();
  const toast = useToast();
  const actions = useActions();
  const today = useToday();
  const item = props.uid ? store.get(props.uid) : undefined;
  const d: CartData & MultiFormProps = item ? (item.d as CartData & MultiFormProps) : (props as CartData & MultiFormProps);
  const target = item ? item.uid : props.replaceUid;

  const [rows, setRows] = useState<Row[]>(() => {
    const start: MultiRow[] = item ? ((item.d.legs as FlightLeg[]) || []) : props.rows?.length ? props.rows : [{}, {}];
    const filled = start.map((r, i) => (i && !r.depart && !r.origin && !r.place && !r.city ? { ...M.next(start[i - 1] || {}), ...r } : r));
    return filled.map(r => ({ ...r, key: nextKey() }));
  });
  const [pax, setPax] = useState<Pax>(() => toPax({ adults: +(d.adults ?? 0) || (kind === 'visa' ? 1 : 2), children: +(d.children ?? 0) || 0, group: d.group, rooms: d.rooms }, !!M.rooms));
  const [cabin, setCabin] = useState(String(d.cabin || 'Economy'));
  const [err, setErr] = useState<RowError | null>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const paxRef = useRef<FieldHandle>(null);
  const places = useRef<Record<string, PlaceHandle | null>>({});
  const min = M.min || 1;

  const setRow = (key: number, patch: MultiRow) => {
    setErr(null);
    setRows(rs => rs.map(r => {
      if (r.key !== key) return r;
      const next = { ...r, ...patch };
      // A return before the new start date is cleared
      if (patch.depart !== undefined && next.ret && patch.depart && next.ret < patch.depart) next.ret = '';
      return next;
    }));
  };

  const addRow = () => {
    const last = rows[rows.length - 1] || {};
    const row = { ...M.next(last), key: nextKey() };
    setRows(rs => [...rs, row]);
    requestAnimationFrame(() => {
      const el = listRef.current?.lastElementChild;
      motion.tabIn(el);
      el?.querySelector<HTMLElement>('.combo__input, select, input[type="date"]')?.focus();
    });
  };

  const backToOne = (trip: 'return' | 'oneway') => {
    // Back to one flight: keep flight 1, and use the last flight's date as the return
    const first = rows[0], last = rows[rows.length - 1];
    actions.openCartForm('flight', {
      replaceUid: target,
      values: {
        origin: first?.origin, to: first?.to, depart: first?.depart || '', ret: trip === 'return' && rows.length > 1 ? last.depart || '' : '',
        when: first?.depart ? 'dates' : '', trip, cabin, ...paxToData(pax),
      },
    });
  };

  const fail = (key: number, field: keyof MultiRow, msg: string) => {
    setErr({ key, field, msg });
    requestAnimationFrame(() => {
      const ph = places.current[`${key}-${field}`];
      if (ph) { ph.fail(msg); return; }
      const el = listRef.current?.querySelector<HTMLElement>(`#r-${field}-${key}`);
      el?.focus();
      motion.shake(el?.closest('.field'));
    });
    return null;
  };

  const read = (r: Row): MultiRow | null => {
    switch (kind) {
      case 'hotel': {
        const x = { city: (r.city || '').trim(), depart: r.depart || '', ret: r.ret || '', stars: r.stars || 'Any' };
        if (!x.city) return fail(r.key, 'city', 'Enter a city or area.');
        if (x.depart && x.ret && x.ret <= x.depart) return fail(r.key, 'ret', 'Check-out must be after check-in.');
        return { ...x, when: x.depart ? 'dates' : '' } as MultiRow;
      }
      case 'transport': {
        const t = getTransport(r.service);
        const x = { service: t.id, place: (r.place || '').trim(), depart: r.depart || '', ret: t.dates === 'range' ? r.ret || '' : '' };
        if (!x.place) return fail(r.key, 'place', 'Enter a city, airport or area.');
        if (x.depart && x.ret && x.ret < x.depart) return fail(r.key, 'ret', 'End date must be after the start.');
        return x;
      }
      case 'visa': {
        const x = { country: r.country || visaOptions()[0].id, depart: r.depart || '', ret: r.ret || '' };
        if (x.depart && x.ret && x.ret < x.depart) return fail(r.key, 'ret', 'Exit date must be after entry.');
        return { ...x, when: x.depart ? 'dates' : '', retopen: x.depart && !x.ret ? '1' : '' } as MultiRow;
      }
      case 'flight': {
        const x = { origin: (r.origin || '').trim(), to: (r.to || '').trim(), depart: r.depart || '' };
        if (!x.origin) return fail(r.key, 'origin', 'Enter where this flight leaves from.');
        if (!x.to) return fail(r.key, 'to', 'Enter where this flight goes.');
        if (!x.depart) return fail(r.key, 'depart', 'Choose a date for this flight.');
        return x;
      }
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const out: MultiRow[] = [];
    for (const r of rows) { const x = read(r); if (!x) return; out.push(x); }
    if (!paxRef.current?.validate()) return;
    const shared = paxToData(pax);
    modal.close();
    if (M.combine) {
      const legs = out as FlightLeg[];
      const data: CartData = { ...shared, legs, trip: 'multi', cabin, origin: legs[0].origin, to: legs[legs.length - 1].to, depart: legs[0].depart };
      if (target) { store.update(target, data); toast('Cart updated.'); return; }
      setTimeout(() => actions.addAndShow(kind, data), 280);
      return;
    }
    setTimeout(() => {
      out.forEach(x => store.add(kind, { ...x, ...shared } as CartData));
      actions.openCartDrawer({ highlightLast: true });
      toast(`${out.length} ${out.length === 1 ? M.unit[0] : M.unit[1]} added to your Travel Cart.`);
    }, 280);
  };

  const msg = (key: number, field: keyof MultiRow) => (err && err.key === key && err.field === field ? err.msg : '');
  const dateField = (r: Row, field: 'depart' | 'ret', label: string, minDate?: string) => (
    <div className={`field${msg(r.key, field) ? ' is-invalid' : ''}`}>
      <label className="field__label" htmlFor={`r-${field}-${r.key}`}>{label}</label>
      <input className="input" type="date" id={`r-${field}-${r.key}`} min={minDate || today} value={r[field] || ''}
        onChange={e => setRow(r.key, { [field]: e.target.value })} />
      <span className="field__error" aria-live="polite">{msg(r.key, field)}</span>
    </div>
  );
  const place = (r: Row, field: 'city' | 'place' | 'origin' | 'to', label: string, source: 'places' | 'airports', placeholder: string, icon?: 'plane') => (
    <PlaceField ref={h => { places.current[`${r.key}-${field}`] = h; }} source={source} label={label} icon={icon} value={r[field] || ''}
      onChange={x => setRow(r.key, { [field]: x })} placeholder={placeholder} />
  );

  const rowFields = (r: Row) => {
    switch (kind) {
      case 'hotel':
        return <>
          {place(r, 'city', 'City or area', 'places', 'City or area')}
          {dateField(r, 'depart', 'Check-in')}
          {dateField(r, 'ret', 'Check-out', r.depart)}
          <div className="field"><label className="field__label" htmlFor={`r-stars-${r.key}`}>Hotel class</label>
            <select className="select" id={`r-stars-${r.key}`} value={r.stars || 'Any'} onChange={e => setRow(r.key, { stars: e.target.value })}>
              {C.hotelClass.map(o => <option key={o}>{o}</option>)}
            </select></div>
        </>;
      case 'transport': {
        const t = getTransport(r.service);
        return <>
          <div className="field"><label className="field__label" htmlFor={`r-service-${r.key}`}>Service</label>
            <select className="select" id={`r-service-${r.key}`} value={t.id} onChange={e => setRow(r.key, { service: e.target.value })}>
              {C.transportServices.map(x => <option key={x.id} value={x.id}>{x.label}</option>)}
            </select></div>
          {place(r, 'place', 'Pick-up city or airport', 'places', 'City, airport or area')}
          {dateField(r, 'depart', t.labels.depart)}
          <div className="multi-row__ret" hidden={t.dates !== 'range'}>{dateField(r, 'ret', t.labels.ret || 'End date', r.depart)}</div>
        </>;
      }
      case 'visa':
        return <>
          <div className="field"><label className="field__label" htmlFor={`r-country-${r.key}`}>Visa for</label>
            <select className="select" id={`r-country-${r.key}`} value={r.country || visaOptions()[0].id} onChange={e => setRow(r.key, { country: e.target.value })}>
              {visaOptions().map(x => <option key={x.id} value={x.id}>{x.name}{x.fee ? ` · ${fmtPHP(x.fee)} each` : ''}</option>)}
            </select></div>
          {dateField(r, 'depart', 'Entry date (optional)')}
          {dateField(r, 'ret', 'Exit date (optional)', r.depart)}
        </>;
      case 'flight':
        return <>
          {place(r, 'origin', 'From', 'airports', 'City, airport or code', 'plane')}
          {place(r, 'to', 'To', 'airports', 'City, airport or code')}
          {dateField(r, 'depart', 'Date')}
        </>;
    }
  };

  const count = rows.length;
  const submitLabel = target ? 'Save changes' : M.combine ? `Add ${count} ${M.unit[1]} to cart` : `Add ${count} ${count === 1 ? M.unit[0] : M.unit[1]} to cart`;

  return (
    <form className="cart-form multi-form" noValidate onSubmit={submit}>
      {kind === 'flight' && (
        <div className="field trip-type multi-form__trip" role="radiogroup" aria-labelledby="mf-trip-l">
          <span className="field__label" id="mf-trip-l">Flight</span>
          <div className="seg seg--type">
            <label className="seg__opt"><input type="radio" name="_trip" value="return" checked={false} onChange={() => backToOne('return')} /><span>Round trip</span></label>
            <label className="seg__opt"><input type="radio" name="_trip" value="oneway" checked={false} onChange={() => backToOne('oneway')} /><span>One way</span></label>
            <label className="seg__opt"><input type="radio" name="_trip" value="multi" checked readOnly /><span>Multi-city</span></label>
          </div>
        </div>
      )}
      <ol className="multi-rows" ref={listRef}>
        {rows.map((r, i) => (
          <li className={`multi-row multi-row--${kind}`} key={r.key}>
            <span className="multi-row__n" aria-hidden="true">{i + 1}</span>
            {rowFields(r)}
            <button type="button" className="icon-btn multi-row__rm" aria-label="Remove this row" disabled={rows.length <= min}
              onClick={() => setRows(rs => rs.filter(x => x.key !== r.key))}><Icon name="trash" /></button>
          </li>
        ))}
      </ol>
      <button type="button" className="btn btn--ghost btn--sm multi-form__add" disabled={rows.length >= MAX_ROWS} onClick={addRow}>
        <Icon name="plus" /> {M.add}
      </button>
      <div className="form-grid multi-form__shared">
        {M.cabin && <SelectField id="mf-cabin" label="Cabin" icon="plane" value={cabin} onChange={setCabin} options={C.cabins} />}
        <PaxPicker ref={paxRef} inline label={M.paxLabel} value={pax} onChange={setPax} noun={M.noun} />
      </div>
      <div className="cart-form__foot">
        <p className="small muted"><Icon name="info" /><span>{M.combine ? 'All flights are quoted together as one itinerary.' : 'Each row is added as its own request. Your consultant quotes every one.'}</span></p>
        <div className="cluster">
          <button type="button" className="btn btn--ghost" onClick={modal.close}>Cancel</button>
          <button type="submit" className="btn btn--primary"><Icon name="bagPlus" /> <span>{submitLabel}</span></button>
        </div>
      </div>
    </form>
  );
}
