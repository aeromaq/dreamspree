import { Icon } from '@/components/ui/Icon';
import { Picture } from '@/components/ui/Picture';
import type { CartDescription } from '@/lib/cart/types';

/** Item thumbnail: the package photo, or an icon tile for services. */
export function CartMedia({ x, size = 120 }: { x: CartDescription; size?: number }) {
  // Eager: the drawer is hidden until opened, and lazy images there load late
  return x.image
    ? <Picture id={x.image} alt="" w={size} h={size} eager label={x.kindLabel} />
    : <span className="cart-icon-tile"><Icon name={x.icon} /></span>;
}
