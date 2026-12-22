import Link from 'next/link';
import { Picture } from '@/components/ui/Picture';
import { packagesFor } from '@/lib/catalog';
import { fmtPHP } from '@/lib/format';
import type { Destination } from '@/types';

/** A tall photo tile: the place, and the lowest package price when there is one. */
export function DestinationCard({ d, wide }: { d: Destination; wide?: boolean }) {
  const pkgs = packagesFor(d.id);
  const from = pkgs.length ? Math.min(...pkgs.map(p => p.priceFrom)) : 0;
  return (
    <Link className={`dest-card${wide ? ' dest-card--wide' : ''}`} href={`/explore?dest=${d.id}`}>
      <div className="dest-card__media"><Picture id={d.image} alt="" w={600} h={750} label={d.name} /></div>
      <div className="dest-card__body">
        <h3 className="dest-card__name">{d.name}</h3>
        <p className="dest-card__meta">{from ? <>From <strong>{fmtPHP(from)}</strong></> : d.tagline}</p>
      </div>
    </Link>
  );
}
