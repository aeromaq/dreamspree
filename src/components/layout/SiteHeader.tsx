'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { useActions } from '@/components/providers/ActionsProvider';
import { useCart } from '@/components/providers/CartProvider';
import { useSiteContent } from '@/components/providers/ContentProvider';
import { SEARCH_TAB_EVENT } from '@/lib/search-tab';
import { Drawer } from './Drawer';

/** Whether a menu link (edited in the CMS) points at the page being viewed. "/explore#packages"
    stands for the package pages; other links with a #section never show as current. */
function isCurrent(href: string, pathname: string): boolean {
  const [path, hash] = href.split('#');
  if (hash) return hash === 'packages' && pathname.startsWith('/packages');
  if (!path || path === '/') return false;
  return pathname === path || pathname.startsWith(`${path}/`);
}

export function SiteHeader() {
  const pathname = usePathname();
  const { company, nav, destinations } = useSiteContent();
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

  const active = (on: boolean) => (on ? { className: 'is-active', 'aria-current': 'page' as const } : {});
  const closeMenu = () => setMenuOpen(false);
  const phone = company.phones[0];

  return (
    <>
      <header className={`site-header${pathname === '/' ? ' site-header--over' : ''}${scrolled ? ' is-scrolled' : ''}`}>
        <div className="container container--wide site-header__inner">
          <Link className="brand" href="/" aria-label="Dreamspree Travel & Tours home">
            {/* eslint-disable-next-line @next/next/no-img-element -- small static logo, sized by CSS */}
            <img className="brand__logo" src="/assets/img/dreamspree-logo.png" alt="Dreamspree Travel & Tours" width={150} height={60} />
          </Link>
          <nav className="nav" aria-label="Primary">
            {nav.header.map(l => {
              const on = isCurrent(l.href, pathname);
              return <Link key={l.href + l.label} href={l.href} className={`nav__link${on ? ' is-active' : ''}`} aria-current={on ? 'page' : undefined}>{l.label}</Link>;
            })}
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
          <Link href="/" {...active(pathname === '/')} onClick={closeMenu}>Home</Link>
          {nav.header.map(l => <Link key={l.href + l.label} href={l.href} {...active(isCurrent(l.href, pathname))} onClick={closeMenu}>{l.label}</Link>)}
          <Link href="/#custom" onClick={e => {
            closeMenu();
            // Already on the homepage: the router changes no page and fires no hashchange,
            // so switch the search panel to Custom Trip once the menu has slid away
            if (pathname !== '/') return;
            e.preventDefault();
            setTimeout(() => window.dispatchEvent(new CustomEvent(SEARCH_TAB_EVENT, { detail: 'custom' })), 350);
          }}>Build a Custom Trip</Link>
          <Link href="/cart" {...active(pathname.startsWith('/cart'))} onClick={closeMenu}>Travel Cart <span className="drawer__count" data-count={n}>{n}</span></Link>
        </nav>
        <div className="drawer__dests">
          <p className="field__label" style={{ margin: '0 0 .5rem' }}>Popular destinations</p>
          <div className="cluster" style={{ gap: 6 }}>
            {destinations.map(d => <Link key={d.id} className="chip" href={`/explore?dest=${d.id}`} onClick={closeMenu}>{d.name}</Link>)}
          </div>
        </div>
        <div className="drawer__footer">
          <button type="button" className="btn btn--primary btn--block" onClick={() => { closeMenu(); openConsult(); }}>Talk to a Consultant</button>
          <div className="drawer__contact">
            {company.hours}
            {phone ? <a href={`tel:${phone.replace(/\s/g, '')}`}>{phone}</a> : null}
            {company.email ? <a href={`mailto:${company.email}`}>{company.email}</a> : null}
          </div>
        </div>
      </Drawer>
    </>
  );
}
