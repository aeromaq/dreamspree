'use client';
/* Mini cart: slides in when something is added or the header cart button is pressed. */
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Drawer } from '@/components/layout/Drawer';
import { Icon } from '@/components/ui/Icon';
import { useCart } from '@/components/providers/CartProvider';
import { describe } from '@/lib/cart/describe';
import { CART_CHECKOUT_EVENT } from '@/lib/cart/events';
import { fmtPHP } from '@/lib/format';
import { CartMedia } from './CartMedia';
import { CartSummaryRows } from './CartSummaryRows';
import { QuickAdd } from './QuickAdd';

export function CartDrawer() {
  const { items, totals, drawer, closeDrawer, store } = useCart();
  const pathname = usePathname();
  const [removing, setRemoving] = useState<string | null>(null);

  // Following a link out of the drawer closes it
  useEffect(() => { closeDrawer(); }, [pathname, closeDrawer]);

  const remove = (uid: string) => {
    setRemoving(uid);
    setTimeout(() => { store.remove(uid); setRemoving(null); }, 180);
  };

  return (
    <Drawer open={drawer.open} onClose={closeDrawer} className="cart-drawer" panelClassName="cart-drawer__panel" labelledBy="cart-drawer-title" focus=".cart-drawer__head .icon-btn">
      <div className="cart-drawer__head">
        <h2 id="cart-drawer-title"><Icon name="bag" />Travel Cart <span>({items.length})</span></h2>
        <button type="button" className="icon-btn" aria-label="Close Travel Cart" onClick={closeDrawer}><Icon name="x" /></button>
      </div>
      {items.length ? (
        <>
          <div className="cart-drawer__body">
            <ul className="mini-list">
              {items.map((it, i) => {
                const x = describe(it);
                const when = (x.lines.find(l => l[0] === 'calendar') || x.lines[0])?.[1] ?? '';
                const isNew = drawer.highlightLast && i === items.length - 1;
                return (
                  <li key={isNew ? `${it.uid}-${drawer.seq}` : it.uid} className={`mini-item${isNew ? ' is-new' : ''}`}
                    style={removing === it.uid ? { transition: 'opacity .2s', opacity: 0 } : undefined}>
                    <div className="mini-item__media"><CartMedia x={x} /></div>
                    <div className="mini-item__info">
                      <span className="mini-item__kind">{x.kindLabel}</span>
                      <strong>{x.href ? <Link href={x.href}>{x.title}</Link> : x.title}</strong>
                      <span>{when} · {x.paxText}</span>
                    </div>
                    <div className="mini-item__side">
                      <span className={x.price != null ? 'price' : 'price price--request'}>{x.price != null ? fmtPHP(x.price) : 'To be quoted'}</span>
                      <button type="button" className="btn btn--link btn--sm" aria-label={`Remove ${x.title}`} onClick={() => remove(it.uid)}>Remove</button>
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="cart-quick"><span className="field__label">Add to this trip</span><QuickAdd /></div>
          </div>
          <div className="cart-drawer__foot">
            <CartSummaryRows t={totals} />
            <div className="cart-drawer__ctas">
              <Link className="btn btn--ghost" href="/cart" onClick={() => { if (pathname === '/cart') closeDrawer(); }}>View cart</Link>
              <Link className="btn btn--primary" href="/cart#checkout" onClick={e => {
                // Already on the cart page: switch it to the details step instead of navigating
                if (pathname !== '/cart') return;
                e.preventDefault();
                closeDrawer();
                window.dispatchEvent(new Event(CART_CHECKOUT_EVENT));
              }}>Request quotation <Icon name="arrowRight" className="arrow" /></Link>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="cart-drawer__body">
            <div className="cart-empty-mini">
              <span className="cart-icon-tile cart-icon-tile--lg"><Icon name="bag" /></span>
              <h3>Your Travel Cart is empty</h3>
              <p>Add a package, then visa assistance, flights or a hotel. Send it all as one quotation request.</p>
            </div>
          </div>
          <div className="cart-drawer__foot">
            <Link className="btn btn--primary btn--block" href="/explore">Browse packages <Icon name="arrowRight" className="arrow" /></Link>
            <div className="cart-quick"><QuickAdd /></div>
          </div>
        </>
      )}
    </Drawer>
  );
}
