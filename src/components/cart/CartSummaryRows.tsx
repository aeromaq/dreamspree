import { Icon } from '@/components/ui/Icon';
import type { CartTotals } from '@/lib/cart/types';
import { fmtPHP } from '@/lib/format';

/** Order-summary rows shared by the mini cart and the cart page. */
export function CartSummaryRows({ t }: { t: CartTotals }) {
  return (
    <div className="cart-totals">
      {t.pricedCount ? <div><span>Priced items ({t.pricedCount})</span><strong>{fmtPHP(t.subtotal)}</strong></div> : null}
      {t.requestCount ? <div><span>To be quoted ({t.requestCount})</span><strong className="muted">Quoted by consultant</strong></div> : null}
      <div className="cart-totals__total">
        <span>Estimated total{t.requestCount && t.pricedCount ? ' so far' : ''}</span>
        <strong>{t.pricedCount ? fmtPHP(t.subtotal) : 'To be quoted'}</strong>
      </div>
      <p><Icon name="info" /><span>Sample prices. Your consultant confirms every price in one written quotation. Nothing is reserved or charged.</span></p>
    </div>
  );
}
