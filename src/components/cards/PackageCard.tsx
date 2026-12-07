'use client';
import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { Picture } from '@/components/ui/Picture';
import { useToday } from '@/components/providers/TodayProvider';
import { departuresFor, keyInclusions, placeLabel } from '@/lib/catalog';
import { fmtDate, fmtPHP, fmtRange } from '@/lib/format';
import type { TravelPackage } from '@/types';
import { CartToggleButton } from './CartToggleButton';

export function PriceBlock({ p }: { p: TravelPackage }) {
  return (
    <div className="pkg-card__price"><small>From, per person</small><span className="price">{fmtPHP(p.priceFrom)} <em>sample</em></span></div>
  );
}

/** query: search context (travelers, dates) carried into the package page. */
export function PackageCard({ p, row, match, query }: { p: TravelPackage; row?: boolean; match?: string | null; query?: string }) {
  const today = useToday();
  const next = departuresFor(p, today)[0];
  const href = `/packages/${p.id}${query ? '?' + query : ''}`;
  return (
    <article className={`card pkg-card${row ? ' pkg-card--row' : ''}`} data-pkg={p.id}>
      <div className="card__media">
        <Link href={href} tabIndex={-1} aria-hidden="true"><Picture id={p.images[0]} alt="" w={640} h={480} label={p.destination} /></Link>
        <div className="card__tags">
          <span className="badge badge--glass"><Icon name="clock" />{p.duration.days} days · {p.duration.nights} nights</span>
          <span className="badge badge--glass">{p.category}</span>
        </div>
        <CartToggleButton pkgId={p.id} title={p.title} />
      </div>
      <div className="pkg-card__body">
        <div className="pkg-card__loc"><Icon name="pin" />{placeLabel(p)}</div>
        <h3 className="pkg-card__title"><Link href={href}>{p.title}</Link></h3>
        <div className="pkg-card__meta">
          <span><Icon name="calendar" />{next ? (match ? <strong className="pkg-card__match">{match}</strong> : `Next: ${fmtRange(next.date, next.ret)}`) : 'Dates on request'}</span>
          {p.validUntil ? <span>Valid until {fmtDate(p.validUntil)}</span> : null}
        </div>
        <div className="pkg-card__incl">{keyInclusions(p).map(i => <span className="badge" key={i}>{i}</span>)}</div>
        <div className="pkg-card__foot">
          <PriceBlock p={p} />
          <Link className="btn btn--sm btn--primary" href={href}>View details <Icon name="arrowRight" className="arrow" /></Link>
        </div>
      </div>
    </article>
  );
}
