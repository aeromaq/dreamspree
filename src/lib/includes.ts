/* Custom trip inclusions. A custom trip needs at least two things; with only one
   ticked, the traveler is pointed to the tab that books that service directly. */
import type { CartKind } from '@/types';

export const INCL_MIN = 2;

export interface SingleRoute { tab: string; kind?: CartKind; service?: string; label: string }

export const SINGLE: Record<string, SingleRoute> = {
  flights: { tab: 'flights', kind: 'flight', label: 'flights' },
  hotel: { tab: 'hotels', kind: 'hotel', label: 'a hotel' },
  'airport-transfers': { tab: 'transport', kind: 'transport', service: 'airport-transfer', label: 'an airport transfer' },
  'private-car': { tab: 'transport', kind: 'transport', service: 'private-car', label: 'a private car' },
  visa: { tab: 'visa', kind: 'visa', label: 'visa assistance' },
  insurance: { tab: 'insurance', kind: 'insurance', label: 'travel insurance' },
  'city-tour': { tab: 'tours', label: 'a tour package' },
  activities: { tab: 'tours', label: 'a tour package' },
  'theme-parks': { tab: 'tours', label: 'a tour package' },
  'island-hopping': { tab: 'tours', label: 'a tour package' },
};

export const inclCount = (n: number) => (n === 0 ? `Pick at least ${INCL_MIN}` : n < INCL_MIN ? `${n} picked · pick ${INCL_MIN - n} more` : `${n} picked`);

export const inclError = (n: number) =>
  n >= INCL_MIN ? '' : n === 0 ? `Pick at least ${INCL_MIN} things for your custom trip.`
    : `A custom trip combines at least ${INCL_MIN} things. Pick one more, or request the single service instead.`;
