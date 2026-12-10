'use client';
import { useSiteContent } from '@/components/providers/ContentProvider';
import type { TripType } from '@/types';

/** <option>s for destinations of one trip type, grouped by region (put inside a <select>). */
export function DestOptions({ type, anyLabel = 'Any destination', counts, other }: { type?: TripType | ''; anyLabel?: string | null; counts?: boolean; other?: boolean }) {
  const { destinations, packages } = useSiteContent();
  const list = destinations.filter(d => !type || d.type === type);
  const regions = [...new Set(list.map(d => d.region))];
  const count = (id: string) => {
    if (!counts) return '';
    const n = packages.filter(p => p.destinationId === id).length;
    return ` (${n} package${n === 1 ? '' : 's'})`;
  };
  return (
    <>
      {anyLabel != null ? <option value="">{anyLabel}</option> : null}
      {regions.map(r => (
        <optgroup key={r} label={r}>
          {list.filter(d => d.region === r).map(d => <option key={d.id} value={d.id}>{d.name}{count(d.id)}</option>)}
        </optgroup>
      ))}
      {other ? <option value="other">Somewhere else</option> : null}
    </>
  );
}
