'use client';
import { Icon } from '@/components/ui/Icon';
import { useActions } from '@/components/providers/ActionsProvider';
import type { Service } from '@/types';

/** One service as a line of text: name and what it covers. Opens that service's form. */
export function ServiceCard({ s }: { s: Service }) {
  const { routeService } = useActions();
  return (
    <button type="button" className="svc" onClick={() => routeService(s.id)}>
      <span className="svc__name">{s.name}<Icon name="arrowRight" /></span>
      <span className="svc__blurb">{s.blurb}</span>
    </button>
  );
}
