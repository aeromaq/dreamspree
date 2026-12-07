'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { InclPicker } from '@/components/forms/InclPicker';
import { Icon } from '@/components/ui/Icon';
import { useActions } from '@/components/providers/ActionsProvider';

/** Homepage "Build your own trip" card: tick what to include, then open the custom trip form. */
export function CustomTripCard() {
  const { openCustomTrip, openCartNew } = useActions();
  const router = useRouter();
  const [incl, setIncl] = useState<string[]>([]);
  return (
    <div className="custom-band__card" data-reveal>
      <div><InclPicker legend="What should your trip include?" value={incl} onChange={setIncl}
        onSingle={(_id, route) => {
          // "Only need a hotel?" opens that service's form; tours go to the package list
          if (!route.kind) { router.push('/explore'); return; }
          openCartNew(route.kind, route.service ? { service: route.service } : {});
        }} /></div>
      <div className="custom-band__foot">
        <p>Pick at least 2. You can change everything in the next step. Nothing is booked or charged.</p>
        <button type="button" className="btn btn--primary" onClick={() => openCustomTrip({ incl })}>Start my custom trip <Icon name="arrowRight" className="arrow" /></button>
      </div>
    </div>
  );
}
