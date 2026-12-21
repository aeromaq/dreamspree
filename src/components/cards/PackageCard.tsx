'use client';
import Link from 'next/link';
import { Picture } from '@/components/ui/Picture';
import { useToday } from '@/components/providers/TodayProvider';
import { departuresFor, placeLabel } from '@/lib/catalog';
import { fmtPHP, fmtRange } from '@/lib/format';
import type { TravelPackage } from '@/types';
import { CartToggleButton } from './CartToggleButton';

export function PriceBlock({ p }: { p: TravelPackage }) {
  return (
    <div className="pkg-card__price"><small>From</small> <span className="price">{fmtPHP(p.priceFrom)}</span> <small>per person</small></div>
  );
}

/** Photo first, then where, what, when and the starting price. The whole card opens the package.
    query: search context (travelers, dates) carried into the package page. */
export function PackageCard({ p, row, match, query }: { p: TravelPackage; row?: boolean; match?: string | null; query?: string }) {
  const today = useToday();
  const next = departuresFor(p, today)[0];
  const href = `/packages/${p.id}${query ? '?' + query : ''}`;
  const when = match ? <strong className="pkg-card__match">{match}</strong> : next ? `Next departure ${fmtRange(next.date, next.ret)}` : 'Dates on request';
  return (
    <article className={`pkg-card${row ? ' pkg-card--row' : ''}`} data-pkg={p.id}>
      <div className="pkg-card__media">
        <Picture id={p.images[0]} alt="" w={640} h={480} label={p.destination} />
        <span className="pkg-card__dur">{p.duration.days}D {p.duration.nights}N</span>
        <CartToggleButton pkgId={p.id} title={p.title} />
      </div>
      <div className="pkg-card__body">
        <p className="pkg-card__loc">{placeLabel(p)} · {p.category}</p>
        <h3 className="pkg-card__title"><Link href={href}>{p.title}</Link></h3>
        <p className="pkg-card__meta">{when}</p>
        <PriceBlock p={p} />
      </div>
    </article>
  );
}
