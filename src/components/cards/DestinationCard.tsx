import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { Picture } from '@/components/ui/Picture';
import { VisaBadge } from '@/components/ui/VisaBadge';
import { packagesFor } from '@/lib/catalog';
import { fmtPHP } from '@/lib/format';
import type { Destination } from '@/types';

export function DestinationCard({ d, wide }: { d: Destination; wide?: boolean }) {
  const pkgs = packagesFor(d.id);
  const from = pkgs.length ? Math.min(...pkgs.map(p => p.priceFrom)) : 0;
  return (
    <Link className={`dest-card${wide ? ' dest-card--wide' : ''}`} href={`/explore?dest=${d.id}`}>
      <div className="dest-card__media"><Picture id={d.image} alt="" w={600} h={750} label={d.name} /></div>
      <div className="dest-card__top"><VisaBadge visa={d.visa} /></div>
      <div className="dest-card__body">
        <h3 className="dest-card__name">{d.name}</h3>
        <p className="dest-card__tag">{d.tagline}</p>
        <div className="dest-card__meta">
          <span>{from ? <>From <strong>{fmtPHP(from)}</strong> · </> : null}{pkgs.length} package{pkgs.length === 1 ? '' : 's'}</span>
          <span className="dest-card__arrow" aria-hidden="true"><Icon name="arrowUpRight" /></span>
        </div>
      </div>
    </Link>
  );
}
