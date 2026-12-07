'use client';
/* Add / remove a package from the Travel Cart. Reflects whether it is already there. */
import { useRef } from 'react';
import { Icon } from '@/components/ui/Icon';
import { useActions } from '@/components/providers/ActionsProvider';
import { useCart } from '@/components/providers/CartProvider';
import { motion } from '@/lib/motion';

interface Props {
  pkgId: string;
  title: string;
  className?: string;
  /** Show a text label ("Add to cart" / "In your cart") next to the icon. */
  withLabel?: boolean;
}

export function CartToggleButton({ pkgId, title, className = 'icon-btn card__save', withLabel }: Props) {
  const { items } = useCart();
  const actions = useActions();
  const ref = useRef<HTMLButtonElement>(null);
  const on = items.some(i => i.kind === 'package' && i.ref === pkgId);
  return (
    <button ref={ref} type="button" className={`${className}${on ? ' is-active' : ''}`} aria-pressed={on}
      aria-label={on ? `Remove ${title} from Travel Cart` : `Add ${title} to Travel Cart`}
      title={on ? 'In your Travel Cart' : 'Add to Travel Cart'}
      onClick={e => { e.preventDefault(); e.stopPropagation(); actions.togglePackage(pkgId); motion.pop(ref.current); }}>
      <Icon name={on ? 'bagCheck' : 'bagPlus'} />
      {withLabel ? <span>{on ? 'In your cart' : 'Add to cart'}</span> : null}
    </button>
  );
}
