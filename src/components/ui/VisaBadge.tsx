import { Icon } from '@/components/ui/Icon';
import { VISA_BADGE } from '@/lib/catalog';
import type { VisaStatus } from '@/types';

export function VisaBadge({ visa }: { visa: VisaStatus }) {
  const b = VISA_BADGE[visa] || VISA_BADGE.none;
  return <span className="badge badge--glass"><Icon name={b.icon} />{b.label}</span>;
}
