'use client';
import { Icon } from '@/components/ui/Icon';
import { useActions } from '@/components/providers/ActionsProvider';
import { cartCatalog as C } from '@/data/cart-catalog';
import type { CartKind } from '@/types';

const QUICK: CartKind[] = ['custom', 'visa', 'flight', 'hotel', 'transport', 'insurance', 'cruise'];

/** Chips that add another service, pre-filled from what is already in the cart. */
export function QuickAdd() {
  const { openCartNew } = useActions();
  return (
    <div className="cart-quick__row">
      {QUICK.map(k => (
        <button key={k} type="button" className="chip" onClick={() => openCartNew(k)}>
          <Icon name={C.kinds[k].icon} />{C.kinds[k].label}
        </button>
      ))}
    </div>
  );
}
