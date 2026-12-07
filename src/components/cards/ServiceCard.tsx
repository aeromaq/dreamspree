'use client';
import { Icon } from '@/components/ui/Icon';
import { Picture } from '@/components/ui/Picture';
import { useActions } from '@/components/providers/ActionsProvider';
import type { Service } from '@/types';

export function ServiceCard({ s }: { s: Service }) {
  const { routeService } = useActions();
  return (
    <button type="button" className="service-card" onClick={() => routeService(s.id)}>
      <div className="service-card__media"><Picture id={s.image} alt={s.name} w={560} h={350} label={s.short} /></div>
      <div className="service-card__body">
        <span className="service-card__icon" aria-hidden="true"><Icon name={s.icon} /></span>
        <h3>{s.name} <Icon name="arrowRight" /></h3>
        <p>{s.blurb}</p>
      </div>
    </button>
  );
}
