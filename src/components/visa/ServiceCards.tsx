import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { feeText } from '@/lib/visa';

interface Card { id: string; title: string; path: string; summary: string; fee: number | null; processing: string; online: boolean }

/** Visa types of a country, or the passport services, as cards. */
export function ServiceCards({ items }: { items: Card[] }) {
  return (
    <ul className="service-cards">
      {items.map(s => (
        <li key={s.id}>
          <Link className="service-card" href={s.path}>
            <span className="service-card__top">
              <strong>{s.title}</strong>
              {s.online ? <span className="badge badge--online">Apply online</span> : null}
            </span>
            <span className="service-card__summary">{s.summary}</span>
            <span className="service-card__meta">
              <span><Icon name="tag" /> {feeText(s.fee)}</span>
              {s.processing ? <span><Icon name="clock" /> {s.processing.split(/[;.]/)[0]}</span> : null}
            </span>
            <span className="service-card__go">See requirements <Icon name="arrowRight" /></span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
