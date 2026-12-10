'use client';
/* Site-wide actions any component can trigger: enquiries, stories, Travel Cart forms
   and the mini cart. Replaces the prototype's delegated data-attribute handlers
   ([data-enquiry], [data-consult], [data-cart-new], [data-custom-trip] …). */
import { useRouter } from 'next/navigation';
import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react';
import { CartForm, type CartFormProps } from '@/components/cart/CartForm';
import { MULTI, MultiForm, type MultiFormProps, type MultiKind } from '@/components/cart/MultiForm';
import { EnquiryForm } from '@/components/enquiry/EnquiryForm';
import { StoryReader } from '@/components/home/StoryReader';
import { cartCatalog as C } from '@/data/cart-catalog';
import { departuresFor, getPackage, placeLabel, visaForDestination } from '@/lib/catalog';
import type { CartData } from '@/lib/cart/types';
import { addDays, todayISO } from '@/lib/dates';
import { airportCity } from '@/lib/places';
import type { CartKind, EnquiryPrefill } from '@/types';
import { useCart } from './CartProvider';
import { useSiteContent } from './ContentProvider';
import { useModal } from './ModalProvider';
import { useToast } from './ToastProvider';

export interface Actions {
  openEnquiry: (pre?: EnquiryPrefill) => void;
  openConsult: () => void;
  openStory: (id: string) => void;
  openCartForm: (kind: CartKind, o?: Omit<CartFormProps, 'kind'>) => void;
  openCartMulti: (kind: MultiKind, o?: Omit<MultiFormProps, 'kind'>) => void;
  /** A new item of this kind, pre-filled from what is already in the cart. */
  openCartNew: (kind: CartKind, pre?: CartData) => void;
  openCustomTrip: (values?: { incl?: string[]; where?: string }) => void;
  openCartDrawer: (o?: { highlightLast?: boolean }) => void;
  closeCartDrawer: () => void;
  /** Package from a card: add with sensible defaults, or remove if already there. */
  togglePackage: (ref: string) => boolean | undefined;
  /** Add anything, then show the mini cart (the "added to cart" moment). */
  addAndShow: (kind: CartKind, d: CartData, ref?: string) => void;
  routeService: (id: string, extra?: EnquiryPrefill & { query?: string; dest?: string }) => void;
}

const ActionsContext = createContext<Actions | null>(null);
export function useActions(): Actions {
  const ctx = useContext(ActionsContext);
  if (!ctx) throw new Error('useActions must be used inside ActionsProvider');
  return ctx;
}

export function ActionsProvider({ children }: { children: ReactNode }) {
  const modal = useModal();
  const toast = useToast();
  const router = useRouter();
  const { store, openDrawer, closeDrawer, drawer } = useCart();
  const { stories, services } = useSiteContent();

  const openEnquiry = useCallback((pre: EnquiryPrefill = {}) => {
    modal.open(<EnquiryForm pre={pre} />, {
      title: pre.title || 'Talk to a travel consultant',
      subtitle: pre.subtitle || 'Tell us the basics and a human consultant takes it from there.',
      large: true,
      focus: '#enq-name',
    });
  }, [modal]);

  const openConsult = useCallback(() => openEnquiry({
    service: 'consult', title: 'Talk to a travel consultant',
    subtitle: 'A real travel consultant reads every message. Tell us where you are headed and we will plan around you.',
  }), [openEnquiry]);

  const openStory = useCallback((id: string) => {
    const st = stories.find(x => x.id === id);
    if (!st) return;
    modal.open(<StoryReader story={st} />, { title: st.title, subtitle: `${st.category} · ${st.readTime} read · ${st.date}`, large: true });
  }, [modal, stories]);

  const openCartMulti = useCallback((kind: MultiKind, o: Omit<MultiFormProps, 'kind'> = {}) => {
    const M = MULTI[kind];
    const target = o.uid || o.replaceUid;
    modal.open(<MultiForm kind={kind} {...o} />, { title: target ? `Edit ${M.title.toLowerCase()}` : M.title, subtitle: M.sub, large: true });
  }, [modal]);

  const openCartForm = useCallback((kind: CartKind, o: Omit<CartFormProps, 'kind'> = {}) => {
    if (!C.kinds[kind]) return;
    const item = o.uid ? store.get(o.uid) : undefined;
    // Multi-city flights are edited in the multi-line form
    if (item && kind === 'flight' && item.d.legs) { openCartMulti('flight', { uid: item.uid }); return; }
    const k = C.kinds[kind];
    const target = item ? item.uid : o.replaceUid;
    const title = target ? `Edit ${k.label.toLowerCase()}` : kind === 'custom' ? 'Build a custom trip' : `Add ${k.label.toLowerCase()}`;
    const subtitle = kind === 'custom' ? 'Tell us what to include, where and when. A consultant designs the itinerary and quotes it.' : k.blurb || '';
    modal.open(<CartForm kind={kind} {...o} />, { title, subtitle, large: kind !== 'package' && kind !== 'visa' });
  }, [modal, store, openCartMulti]);

  // Pre-fill new items from what is already in the cart (first package's destination and dates)
  const contextDefaults = useCallback((kind: CartKind): CartData => {
    const first = store.list().find(i => i.kind === 'package');
    const p = first ? getPackage(first.ref) : undefined;
    if (!first || !p) return { adults: 2, children: 0 };
    const d = first.d || {};
    const visa = visaForDestination(p.destinationId);
    const base: CartData = { adults: d.adults || 2, children: d.children || 0, group: d.group };
    const ret = d.ret || (d.date ? addDays(String(d.date), p.duration.nights) : '');
    const dates: CartData = d.date ? { when: 'dates', depart: String(d.date), ret: String(ret) } : {};
    const map: Partial<Record<CartKind, CartData>> = {
      visa: { ...base, ...dates, country: visa ? visa.id : 'other' },
      flight: { ...base, ...dates, origin: 'MNL', to: p.airport, trip: 'return' },
      hotel: { ...base, ...dates, city: airportCity(p.airport), rooms: 1 },
      transport: { ...base, service: 'airport-transfer', place: airportCity(p.airport), depart: String(d.date || '') },
      insurance: { ...base, ...dates, dest: p.country },
      custom: { ...base, ...dates, where: placeLabel(p) },
      cruise: { ...base },
    };
    return map[kind] || base;
  }, [store]);

  const openCartNew = useCallback((kind: CartKind, pre: CartData = {}) => {
    const show = () => openCartForm(kind, { values: { ...contextDefaults(kind), ...pre } });
    // From inside the mini cart: close it first so the form is not stacked under it
    if (drawer.open) { closeDrawer(); setTimeout(show, 320); } else show();
  }, [openCartForm, contextDefaults, drawer.open, closeDrawer]);

  const openCustomTrip = useCallback((values: { incl?: string[]; where?: string } = {}) => {
    openCartForm('custom', { values: { adults: 2, children: 0, incl: values.incl || [], where: values.where || '' } });
  }, [openCartForm]);

  const addAndShow = useCallback((kind: CartKind, d: CartData, ref = '') => {
    store.add(kind, d, ref);
    openDrawer({ highlightLast: true });
  }, [store, openDrawer]);

  const togglePackage = useCallback((ref: string) => {
    const p = getPackage(ref);
    if (!p) return undefined;
    const existing = store.findPackage(ref);
    if (existing) { store.remove(existing.uid); toast(`${p.title} removed from your Travel Cart.`); return false; }
    const dep = departuresFor(p, todayISO())[0];
    store.add('package', dep ? { date: dep.date, ret: dep.ret, adults: 2, children: 0 } : { adults: 2, children: 0 }, ref);
    toast(`${p.title} added to your Travel Cart.`, { action: { label: 'View cart', href: '/cart' } });
    return true;
  }, [store, toast]);

  // Services without a dedicated demo flow open an enquiry panel
  const routeService = useCallback((id: string, extra: EnquiryPrefill & { query?: string; dest?: string } = {}) => {
    const sv = services.find(x => x.id === id);
    if (!sv) return;
    if (sv.flow === 'packages') { router.push('/explore' + (extra.query ? '?' + extra.query : '')); return; }
    if (sv.flow === 'visa') { router.push('/visa' + (extra.dest ? '?dest=' + extra.dest : '')); return; }
    // Bookable services become Travel Cart requests; corporate travel stays a proposal enquiry
    const kind = ({ flights: 'flight', hotels: 'hotel', transport: 'transport', cruises: 'cruise', insurance: 'insurance' } as Record<string, CartKind>)[id];
    if (kind && !extra.destination) { openCartForm(kind, { values: { adults: 2, children: 0 } }); return; }
    const { query: _q, dest: _d, ...pre } = extra;
    void _q; void _d;
    openEnquiry({ service: id, title: `${sv.name} enquiry`, subtitle: `${sv.blurb} A consultant prepares options and sends a quotation.`, ...pre });
  }, [router, services, openCartForm, openEnquiry]);

  const value = useMemo<Actions>(() => ({
    openEnquiry, openConsult, openStory, openCartForm, openCartMulti, openCartNew, openCustomTrip,
    openCartDrawer: openDrawer, closeCartDrawer: closeDrawer, togglePackage, addAndShow, routeService,
  }), [openEnquiry, openConsult, openStory, openCartForm, openCartMulti, openCartNew, openCustomTrip, openDrawer, closeDrawer, togglePackage, addAndShow, routeService]);

  return <ActionsContext.Provider value={value}>{children}</ActionsContext.Provider>;
}
