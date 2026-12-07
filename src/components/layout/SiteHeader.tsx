'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { useActions } from '@/components/providers/ActionsProvider';
import { useCart } from '@/components/providers/CartProvider';
import { company } from '@/data/company';
import { SEARCH_TAB_EVENT } from '@/lib/search-tab';
import { Drawer } from './Drawer';

type NavKey = 'home' | 'explore' | 'packages' | 'visa' | 'cart' | 'about';

/** Which nav item is current, from the route (was body[data-page] in the prototype). */
function navFor(path: string): NavKey | '' {
  if (path === '/') return 'home';
  if (path.startsWith('/explore')) return 'explore';
  if (path.startsWith('/packages')) return 'packages';
  if (path.startsWith('/visa')) return 'visa';
  if (path.startsWith('/cart')) return 'cart';
  if (path.startsWith('/about')) return 'about';
  return '';
}

const PRIMARY: { href: string; nav: NavKey | ''; label: string }[] = [
  { href: '/explore', nav: 'explore', label: 'Explore Destinations' },
  { href: '/explore#packages', nav: 'packages', label: 'Travel Packages' },
  { href: '/visa', nav: 'visa', label: 'Visa Assistance' },
  { href: '/#services', nav: '', label: 'Our Services' },
  { href: '/about', nav: 'about', label: 'About Dreamspree' },
];

const DRAWER_DESTS: [string, string][] = [
  ['japan', 'Japan'], ['south-korea', 'South Korea'], ['taiwan', 'Taiwan'], ['hong-kong', 'Hong Kong'], ['vietnam', 'Vietnam'],
  ['boracay', 'Boracay'], ['palawan', 'Palawan'], ['siargao', 'Siargao'], ['cebu', 'Cebu'], ['bohol', 'Bohol'],
];

export function SiteHeader() {
  const pathname = usePathname();
  const page = navFor(pathname);
  const { count, hydrated, openDrawer } = useCart();
  const { openConsult } = useActions();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const n = hydrated ? count : 0;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // The mobile menu never stays open on a desktop-width window, or across pages
  useEffect(() => {
    const onResize = () => { if (window.innerWidth > 1023) setMenuOpen(false); };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- close the menu after navigation
    setMenuOpen(false);
  }, [pathname]);

  const active = (k: NavKey) => (page === k ? { className: 'is-active', 'aria-current': 'page' as const } : {});
  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <header className={`site-header${page === 'home' ? ' site-header--over' : ''}${scrolled ? ' is-scrolled' : ''}`}>
        <div className="container container--wide site-header__inner">
          <Link className="brand" href="/" aria-label="Dreamspree Travel & Tours home">
            {/* eslint-disable-next-line @next/next/no-img-element -- small static logo, sized by CSS */}
            <img className="brand__logo" src="/assets/img/dreamspree-logo.png" alt="Dreamspree Travel & Tours" width={150} height={60} />
          </Link>
          <nav className="nav" aria-label="Primary">
            {PRIMARY.map(l => (
              <Link key={l.href} href={l.href} className={`nav__link${l.nav && page === l.nav ? ' is-active' : ''}`} aria-current={l.nav && page === l.nav ? 'page' : undefined}>{l.label}</Link>
            ))}
          </nav>
          <div className="header-actions">
            <button type="button" className="cart-btn" aria-haspopup="dialog" aria-label={`Travel Cart, ${n} item${n === 1 ? '' : 's'}`} onClick={() => openDrawer()}>
              <Icon name="bag" />
              <span className="cart-btn__label">Travel Cart</span>
              <span className="cart-btn__count" data-count={n}>{n}</span>
            </button>
            <button type="button" className="btn btn--primary btn--sm btn--consult" onClick={openConsult}>Talk to a Consultant</button>
            <button ref={toggleRef} type="button" className="nav-toggle" aria-expanded={menuOpen} aria-controls="drawer" aria-label="Open menu" onClick={() => setMenuOpen(o => !o)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
            </button>
          </div>
        </div>
      </header>

      <Drawer id="drawer" label="Site menu" open={menuOpen} onClose={closeMenu} focus=".drawer__close" returnFocus={() => toggleRef.current}>
        <div className="drawer__head">
          {/* eslint-disable-next-line @next/next/no-img-element -- small static logo */}
          <img src="/assets/img/dreamspree-logo.png" alt="Dreamspree" width={110} height={44} style={{ height: 36, width: 'auto' }} />
          <button type="button" className="icon-btn drawer__close" aria-label="Close menu" onClick={closeMenu}><Icon name="x" /></button>
        </div>
        <nav className="drawer__nav" aria-label="Mobile">
          <Link href="/" {...active('home')} onClick={closeMenu}>Home</Link>
          <Link href="/explore" {...active('explore')} onClick={closeMenu}>Explore Destinations</Link>
          <Link href="/explore#packages" {...active('packages')} onClick={closeMenu}>Travel Packages</Link>
          <Link href="/#custom" onClick={e => {
            closeMenu();
            // Already on the homepage: the router changes no page and fires no hashchange,
            // so switch the search panel to Custom Trip once the menu has slid away
            if (pathname !== '/') return;
            e.preventDefault();
            setTimeout(() => window.dispatchEvent(new CustomEvent(SEARCH_TAB_EVENT, { detail: 'custom' })), 350);
          }}>Build a Custom Trip</Link>
          <Link href="/visa" {...active('visa')} onClick={closeMenu}>Visa Assistance</Link>
          <Link href="/#services" onClick={closeMenu}>Our Services</Link>
          <Link href="/cart" {...active('cart')} onClick={closeMenu}>Travel Cart <span className="drawer__count" data-count={n}>{n}</span></Link>
          <Link href="/about" {...active('about')} onClick={closeMenu}>About Dreamspree</Link>
        </nav>
        <div className="drawer__dests">
          <p className="field__label" style={{ margin: '0 0 .5rem' }}>Popular destinations</p>
          <div className="cluster" style={{ gap: 6 }}>
            {DRAWER_DESTS.map(([id, name]) => <Link key={id} className="chip" href={`/explore?dest=${id}`} onClick={closeMenu}>{name}</Link>)}
          </div>
        </div>
        <div className="drawer__footer">
          <button type="button" className="btn btn--primary btn--block" onClick={() => { closeMenu(); openConsult(); }}>Talk to a Consultant</button>
          <div className="drawer__contact">
            Mon–Fri, 9 AM – 7 PM
            <a href={`tel:${company.phones[0].replace(/\s/g, '')}`}>{company.phones[0]}</a>
            <a href={`mailto:${company.email}`}>{company.email}</a>
          </div>
        </div>
      </Drawer>
    </>
  );
}
