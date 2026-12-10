'use client';
/* Travel Cart page. Three steps like an online checkout:
   1 Your cart → 2 Your details → 3 Request sent.
   The "checkout" emails a quotation request to the consultant team through
   the API. It is not a payment and nothing is reserved or stored. */
import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Field } from '@/components/forms/Field';
import { PageHead } from '@/components/layout/PageHead';
import { useActions } from '@/components/providers/ActionsProvider';
import { useCart } from '@/components/providers/CartProvider';
import { useModal } from '@/components/providers/ModalProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { Icon } from '@/components/ui/Icon';
import { Skeletons } from '@/components/ui/Skeletons';
import { cartCatalog as C } from '@/data/cart-catalog';
import { CONSENT, CONTACT_CHANNELS, PRIVACY_NOTE } from '@/data/company';
import { sendForm } from '@/lib/forms';
import { Honeypot } from '@/components/forms/Honeypot';
import { useFieldErrors } from '@/hooks/useFieldErrors';
import { getDestination, getPackage, visaForDestination } from '@/lib/catalog';
import { describe, isGroup, NOUN, paxOf } from '@/lib/cart/describe';
import { CART_CHECKOUT_EVENT } from '@/lib/cart/events';
import type { CartItem, CartTotals } from '@/lib/cart/types';
import { fmtDate, fmtPHP } from '@/lib/format';
import { motion } from '@/lib/motion';
import { PAX_MAX } from '@/lib/pax';
import type { CartKind } from '@/types';
import { CartMedia } from './CartMedia';
import { CartSummaryRows } from './CartSummaryRows';

type Step = 'cart' | 'checkout' | 'done';
interface Sent { name: string; contact: string; email: string; copied: boolean; ref: string; totals: CartTotals }


const ORDER: CartKind[] = ['package', 'custom', 'visa', 'flight', 'hotel', 'transport', 'insurance', 'cruise'];
const COMPLETE: CartKind[] = ['custom', 'visa', 'flight', 'hotel', 'transport', 'insurance', 'cruise'];
const STEP_LABELS = ['Your cart', 'Your details', 'Request sent'];
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;

export function TravelCart() {
  const { items, totals, hydrated } = useCart();
  const [step, setStep] = useState<Step>('cart');
  const [sent, setSent] = useState<Sent | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const moved = useRef(false);

  const go = (next: Step) => {
    moved.current = true;
    setStep(next);
    history.replaceState(history.state, '', location.pathname + (next === 'checkout' ? '#checkout' : ''));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Arriving at /cart#checkout with items goes straight to the details step
  useEffect(() => {
    if (!hydrated) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the URL hash is browser-only
    if (location.hash === '#checkout' && items.length) setStep('checkout');
    const onCheckout = () => { if (items.length) go('checkout'); };
    window.addEventListener(CART_CHECKOUT_EVENT, onCheckout);
    return () => window.removeEventListener(CART_CHECKOUT_EVENT, onCheckout);
    // Only on hydration and when emptiness changes
  }, [hydrated, items.length > 0]); // eslint-disable-line react-hooks/exhaustive-deps

  // Emptied from elsewhere (mini cart, another tab) while filling in details
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reacting to an external store change
    if (hydrated && step === 'checkout' && !items.length) go('cart');
  }, [hydrated, step, items.length]);

  useEffect(() => { if (moved.current) motion.tabIn(root.current); }, [step]);

  // The sticky mobile total bar needs room at the bottom of the page
  const showBar = hydrated && step === 'cart' && items.length > 0;
  useEffect(() => {
    document.body.classList.toggle('has-mobile-bar', showBar);
    return () => document.body.classList.remove('has-mobile-bar');
  }, [showBar]);

  const idx = { cart: 0, checkout: 1, done: 2 }[step];
  const steps = (
    <ol className="checkout-steps" aria-label="Quotation request progress">
      {STEP_LABELS.map((l, i) => (
        <li key={l} className={[i < idx && 'is-done', i === idx && 'is-current'].filter(Boolean).join(' ') || undefined} aria-current={i === idx ? 'step' : undefined}>
          <span className="checkout-steps__n">{i < idx ? <Icon name="check" /> : i + 1}</span>{l}
        </li>
      ))}
    </ol>
  );

  return (
    <>
      <PageHead
        className="page-head--cart"
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Travel Cart' }]}
        title={<>Your <span className="em">Travel Cart</span></>}
        lede="Everything for your trip in one place. Review it, then send one quotation request to a consultant. Nothing is booked or charged."
        extra={steps}
      />
      <section className="section section--tight" aria-label="Travel Cart">
        <div className="container">
          <div className="demo-banner" style={{ marginBottom: '1rem' }}>
            <Icon name="info" />
            <span>Your cart is saved in this browser until you send it to a consultant. Nothing is reserved or charged.</span>
          </div>
          <div ref={root}>
            {!hydrated ? (
              <div className="grid grid--3" aria-busy="true"><Skeletons n={3} /></div>
            ) : step === 'done' && sent ? (
              <Done sent={sent} />
            ) : step === 'checkout' && items.length ? (
              <Checkout totals={totals} onBack={() => go('cart')} onSent={s => { setSent(s); go('done'); }} />
            ) : items.length ? (
              <CartLines items={items} totals={totals} onCheckout={() => go('checkout')} />
            ) : (
              <Empty />
            )}
          </div>
        </div>
      </section>
      {showBar ? (
        <div className="mobile-bar" aria-label="Cart total">
          <div>
            <span className={totals.pricedCount ? 'price' : 'price price--request'}>{totals.pricedCount ? fmtPHP(totals.subtotal) : 'To be quoted'}</span>
            <small>{plural(items.length, 'item')}{totals.requestCount ? ` · ${totals.requestCount} to be quoted` : ''}</small>
          </div>
          <button type="button" className="btn btn--primary" onClick={() => go('checkout')}>Request quotation</button>
        </div>
      ) : null}
    </>
  );
}

/* ---------- Step 1: cart ---------- */
function CartLines({ items, totals, onCheckout }: { items: CartItem[]; totals: CartTotals; onCheckout: () => void }) {
  const { store } = useCart();
  const modal = useModal();
  const toast = useToast();
  const sorted = [...items].sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind) || a.addedAt - b.addedAt);

  const clearCart = () => modal.open(
    <>
      <p className="muted">Remove all {items.length} items from your Travel Cart on this device?</p>
      <div className="cluster" style={{ justifyContent: 'flex-end', marginTop: '1rem' }}>
        <button type="button" className="btn btn--ghost" onClick={modal.close}>Keep my cart</button>
        <button type="button" className="btn btn--danger" onClick={() => { store.clear(); modal.close(); toast('Travel Cart cleared.'); }}>Clear cart</button>
      </div>
    </>,
    { title: 'Clear your Travel Cart?' },
  );

  return (
    <div className="cart-layout">
      <div className="cart-main">
        <div className="cart-main__head">
          <h2>{plural(sorted.length, 'item')} in your cart</h2>
          <span className="small muted">Prices are optional: anything without a price is quoted by your consultant.</span>
        </div>
        <VisaSuggestions items={sorted} />
        <div className="cart-lines" aria-live="polite">{sorted.map(it => <CartLine key={it.uid} it={it} />)}</div>
        <CompleteTrip items={items} />
      </div>
      <aside className="cart-summary" aria-label="Order summary">
        <Summary t={totals} />
        <button type="button" className="btn btn--primary btn--lg btn--block" onClick={onCheckout}>Request quotation <Icon name="arrowRight" className="arrow" /></button>
        <Link className="btn btn--ghost btn--block" href="/explore">Continue browsing</Link>
        <button type="button" className="btn btn--link btn--sm" onClick={clearCart}>Clear cart</button>
      </aside>
    </div>
  );
}

function CartLine({ it }: { it: CartItem }) {
  const { store } = useCart();
  const { openCartForm } = useActions();
  const toast = useToast();
  const [leaving, setLeaving] = useState(false);
  const x = describe(it);
  const noun = NOUN[it.kind];
  const { a, c } = paxOf(it.d || {});
  const group = isGroup(it.d || {});

  const qty = (delta: number) => store.update(it.uid, { adults: Math.min(PAX_MAX - c, Math.max(1, a + delta)) });
  const remove = () => {
    setLeaving(true);
    setTimeout(() => { store.remove(it.uid); toast(`${x.title} removed.`); }, 200);
  };

  return (
    <article className="cart-line" style={leaving ? { transition: 'opacity .2s, transform .2s', opacity: 0, transform: 'translateX(12px)' } : undefined}>
      <div className="cart-line__media">
        {x.href ? <Link href={x.href} tabIndex={-1} aria-hidden="true"><CartMedia x={x} size={240} /></Link> : <CartMedia x={x} size={240} />}
      </div>
      <div className="cart-line__body">
        <div className="cart-line__top">
          <div className="cart-line__info">
            <span className="cart-line__kind"><Icon name={x.icon} />{x.kindLabel}</span>
            <h3>{x.href ? <Link href={x.href}>{x.title}</Link> : x.title}</h3>
            <ul className="cart-line__meta">{x.lines.map(([ic, t], i) => <li key={i}><Icon name={ic} />{t}</li>)}</ul>
          </div>
          <div className="cart-line__price">
            <span className={x.price != null ? 'price' : 'price price--request'}>{x.price != null ? fmtPHP(x.price) : 'To be quoted'}</span>
            <small>{x.price != null ? x.note : 'Quoted by your consultant'}</small>
          </div>
        </div>
        <div className="cart-line__actions">
          {group ? (
            <div className="cart-line__qty cart-line__qty--group"><Icon name="users" /><span><strong>Group booking</strong> · {a} {noun}s</span></div>
          ) : (
            <div className="cart-line__qty">
              <span className="small muted">Adults</span>
              <div className="counter counter--sm">
                <button type="button" className="counter__btn" aria-label={`Fewer ${noun}s for ${x.title}`} disabled={a <= 1} onClick={() => qty(-1)}><Icon name="minus" /></button>
                <span className="counter__val" aria-live="polite">{a}</span>
                <button type="button" className="counter__btn" aria-label={`More ${noun}s for ${x.title}`} disabled={a + c >= PAX_MAX} onClick={() => qty(1)}><Icon name="plus" /></button>
              </div>
            </div>
          )}
          <div className="cluster" style={{ gap: 4 }}>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => openCartForm(it.kind, { uid: it.uid })}><Icon name="edit" /> Edit details</button>
            <button type="button" className="btn btn--link btn--sm" onClick={remove}><Icon name="trash" /> Remove</button>
          </div>
        </div>
      </div>
    </article>
  );
}

/** Suggest visa assistance when a package needs a visa and none is in the cart. */
function VisaSuggestions({ items }: { items: CartItem[] }) {
  const { openCartNew } = useActions();
  const out = items.filter(i => i.kind === 'package').flatMap(i => {
    const p = getPackage(i.ref);
    const dest = getDestination(p?.destinationId);
    const v = visaForDestination(p?.destinationId);
    if (!p || !dest || dest.visa !== 'required' || !v || items.some(j => j.kind === 'visa' && j.d.country === v.id)) return [];
    return [{ key: i.uid, p, v }];
  }).slice(0, 2);
  return (
    <>
      {out.map(({ key, p, v }) => (
        <div key={key} className="notice cart-suggest">
          <Icon name="passport" />
          <div><strong>{p.destination} needs a visa for Philippine passport holders.</strong> Add {v.name} visa assistance so your consultant prepares the checklist and books the appointment.</div>
          <button type="button" className="btn btn--sm btn--primary" onClick={() => openCartNew('visa', { country: v.id })}><Icon name="bagPlus" /> Add visa</button>
        </div>
      ))}
    </>
  );
}

function CompleteTrip({ items, empty }: { items: CartItem[]; empty?: boolean }) {
  const { openCartNew } = useActions();
  return (
    <section className="complete-trip" aria-labelledby="complete-title">
      <h2 id="complete-title">{empty ? 'Or start with a service' : 'Complete your trip'}</h2>
      <div className="complete-trip__grid">
        {COMPLETE.map(k => {
          const n = items.filter(i => i.kind === k).length;
          return (
            <button key={k} type="button" className={`add-tile${k === 'custom' ? ' add-tile--wide' : ''}`} onClick={() => openCartNew(k)}>
              <span className="add-tile__icon"><Icon name={C.kinds[k].icon} /></span>
              <span className="add-tile__text"><strong>{C.kinds[k].label}</strong><small>{C.kinds[k].blurb}</small></span>
              <span className="add-tile__cta">{n ? `${n} added · add another` : 'Add'} <Icon name="plus" /></span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function Summary({ t }: { t: CartTotals }) {
  const start = t.items.map(x => x.start).filter(Boolean).sort()[0];
  return (
    <>
      <h2>Order summary</h2>
      <ul className="cart-summary__items">
        {t.items.map((x, i) => <li key={i}><span>{x.title}</span><strong className={x.price != null ? '' : 'muted'}>{x.price != null ? fmtPHP(x.price) : 'To be quoted'}</strong></li>)}
      </ul>
      {start ? <p className="cart-summary__when"><Icon name="calendar" />Trip starts around <strong>{start.length === 10 ? fmtDate(start) : start}</strong></p> : null}
      <CartSummaryRows t={t} />
    </>
  );
}

function Empty() {
  return (
    <>
      <div className="empty cart-empty">
        <div className="empty__icon"><Icon name="bag" /></div>
        <h3>Your Travel Cart is empty</h3>
        <p>Start with a package, then add visa assistance, flights, a hotel or transport. Everything goes to your consultant as one quotation request.</p>
        <div className="cluster" style={{ justifyContent: 'center' }}>
          <Link className="btn btn--primary" href="/explore">Browse packages <Icon name="arrowRight" className="arrow" /></Link>
          <Link className="btn btn--ghost" href="/visa">Check visa readiness</Link>
        </div>
      </div>
      <CompleteTrip items={[]} empty />
    </>
  );
}

/* ---------- Step 2: details ---------- */
type CoKey = 'name' | 'email' | 'phone' | 'consent';
const CO_IDS: Record<CoKey, string> = { name: 'co-name', email: 'co-email', phone: 'co-phone', consent: 'co-consent' };
const BUDGETS = ['Under ₱50,000', '₱50,000 – ₱150,000', '₱150,000 – ₱300,000', 'Over ₱300,000'];
const FLEX = ['Exact dates', 'Flexible by a few days', 'Flexible by a few weeks'];

function Checkout({ totals, onBack, onSent }: { totals: CartTotals; onBack: () => void; onSent: (s: Sent) => void }) {
  const { store } = useCart();
  const [v, setV] = useState({ name: '', email: '', phone: '', contact: CONTACT_CHANNELS[0], budget: '', flex: FLEX[0], notes: '', consent: false });
  const { errors, validate, clear } = useFieldErrors<CoKey>(CO_IDS);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [hp, setHp] = useState('');
  const set = <K extends keyof typeof v>(k: K, val: (typeof v)[K]) => { setV(s => ({ ...s, [k]: val })); if (k in CO_IDS) clear(k as CoKey); };

  useEffect(() => { const t = setTimeout(() => document.getElementById(CO_IDS.name)?.focus(), 50); return () => clearTimeout(t); }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (sending) return;
    if (!validate(v, { name: { required: true }, email: { required: true, email: true }, phone: { required: true, tel: true }, consent: { checked: true } })) return;
    setSending(true);
    setError('');
    const res = await sendForm('quotation', {
      name: v.name.trim(), email: v.email.trim(), phone: v.phone.trim(), contact: v.contact, consent: v.consent,
      budget: v.budget, flexibility: v.flex, notes: v.notes.trim(), subtotal: totals.subtotal, website: hp,
      items: totals.items.slice(0, 30).map(i => ({
        kind: i.kind, kind_label: i.kindLabel.slice(0, 80), title: i.title.slice(0, 200),
        lines: i.lines.map(l => l[1]).filter(Boolean).slice(0, 12).map(t => t.slice(0, 300)),
        price: i.price, note: (i.note || '').slice(0, 160), href: i.href ? window.location.origin + i.href : '',
      })),
    });
    setSending(false);
    if (!res.ok) { setError(res.message); return; }
    // Sent: keep a snapshot for the confirmation, then empty the cart like an order
    onSent({ name: v.name.trim().split(' ')[0], contact: v.contact, email: v.email.trim(), copied: res.confirmationSent, ref: res.reference, totals });
    store.clear();
  };

  return (
    <div className="cart-layout">
      <div className="cart-main">
        <form className="checkout" noValidate onSubmit={submit}>
          <h2>Who should we send the quotation to?</h2>
          <p className="muted">A consultant reviews every item, confirms availability and sends one written quotation. No payment is taken.</p>
          <div className="form-grid">
            <Field id={CO_IDS.name} label="Full name" error={errors.name || ''}>
              <input className="input" id={CO_IDS.name} name="name" autoComplete="name" required maxLength={120} placeholder="Juan dela Cruz"
                value={v.name} onChange={e => set('name', e.target.value)} aria-invalid={errors.name ? true : undefined} />
            </Field>
            <Field id={CO_IDS.email} label="Email" error={errors.email || ''}>
              <input className="input" id={CO_IDS.email} name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.com"
                value={v.email} onChange={e => set('email', e.target.value)} aria-invalid={errors.email ? true : undefined} />
            </Field>
            <Field id={CO_IDS.phone} label="Mobile number" error={errors.phone || ''}>
              <input className="input" id={CO_IDS.phone} name="phone" type="tel" autoComplete="tel" required maxLength={40} placeholder="+63 9XX XXX XXXX"
                value={v.phone} onChange={e => set('phone', e.target.value)} aria-invalid={errors.phone ? true : undefined} />
            </Field>
            <Field id="co-contact" label="Preferred contact">
              <select className="select" id="co-contact" name="contact" value={v.contact} onChange={e => set('contact', e.target.value)}>
                {CONTACT_CHANNELS.map(c => <option key={c}>{c}</option>)}
              </select>
            </Field>
            <Field id="co-budget" label="Budget for the whole trip (optional)">
              <select className="select" id="co-budget" name="budget" value={v.budget} onChange={e => set('budget', e.target.value)}>
                <option value="">Prefer not to say</option>
                {BUDGETS.map(b => <option key={b}>{b}</option>)}
              </select>
            </Field>
            <Field id="co-flex" label="Are your dates flexible?">
              <select className="select" id="co-flex" name="flex" value={v.flex} onChange={e => set('flex', e.target.value)}>
                {FLEX.map(f => <option key={f}>{f}</option>)}
              </select>
            </Field>
            <Field id="co-notes" label="Anything else your consultant should know?" full>
              <textarea className="textarea" id="co-notes" name="notes" maxLength={4000} placeholder="Room preferences, ages of children, special occasions, dietary needs…"
                value={v.notes} onChange={e => set('notes', e.target.value)} />
            </Field>
            <Field full error={errors.consent || ''}>
              <label className="checkbox">
                <input type="checkbox" id={CO_IDS.consent} name="consent" required checked={v.consent} onChange={e => set('consent', e.target.checked)} />
                <span>{CONSENT}</span>
              </label>
            </Field>
          </div>
          <Honeypot value={hp} onChange={setHp} />
          {error ? <p className="form-error" role="alert"><Icon name="info" /><span>{error}</span></p> : null}
          <p className="small muted" style={{ marginTop: '1rem' }}>{PRIVACY_NOTE}</p>
          <div className="checkout__foot">
            <button type="button" className="btn btn--ghost" onClick={onBack}><Icon name="chevronLeft" /> Back to cart</button>
            <button type="submit" className="btn btn--primary btn--lg" disabled={sending} aria-busy={sending || undefined}>
              {sending ? 'Sending…' : <>Send quotation request <Icon name="arrowRight" className="arrow" /></>}
            </button>
          </div>
        </form>
      </div>
      <aside className="cart-summary" aria-label="Order summary">
        <Summary t={totals} />
      </aside>
    </div>
  );
}

/* ---------- Step 3: confirmation ---------- */
function Done({ sent }: { sent: Sent }) {
  const t = sent.totals;
  return (
    <div className="cart-done">
      <div className="success-icon"><Icon name="check" /></div>
      <h2>Thanks, {sent.name}. Your quotation request is in.</h2>
      <p className="muted">Reference <strong>{sent.ref}</strong> · {plural(t.items.length, 'item')}{t.requestCount ? `, ${t.requestCount} to be quoted` : ''}</p>
      <ol className="cart-done__next">
        <li><strong>A consultant reviews your request</strong><span>They check every item and contact you on {sent.contact}.</span></li>
        <li><strong>Your written quotation</strong><span>Prices for every item, including the ones still to be quoted, with what is and is not included.</span></li>
        <li><strong>You decide</strong><span>Accept, change or ask questions. Nothing is booked or charged until you confirm.</span></li>
      </ol>
      {sent.copied ? <p className="muted">We have emailed a copy of your request to <strong>{sent.email}</strong>.</p> : null}
      <div className="cluster" style={{ justifyContent: 'center' }}>
        <Link className="btn btn--primary" href="/">Back to home</Link>
        <Link className="btn btn--ghost" href="/explore">Browse more packages</Link>
      </div>
    </div>
  );
}
