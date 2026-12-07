'use client';
import type { ReactNode } from 'react';
import { useActions } from '@/components/providers/ActionsProvider';

/** Opens the custom trip form, optionally with a destination. Replaces [data-custom-trip]. */
export function CustomTripButton({ className = 'btn btn--ghost', where, children }: { className?: string; where?: string; children: ReactNode }) {
  const { openCustomTrip } = useActions();
  return <button type="button" className={className} onClick={() => openCustomTrip({ where })}>{children}</button>;
}
