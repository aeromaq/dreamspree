import type { CartKind, IconName, ImageRef } from '@/types';

export interface FlightLeg { origin: string; to: string; depart: string }

/** Item details as stored in localStorage. Kept loose (strings and numbers, like the
    prototype's form data) so carts saved by the static site keep working. */
export interface CartData {
  adults?: number | string;
  children?: number | string;
  rooms?: number | string;
  group?: string | boolean;
  when?: string;
  depart?: string;
  ret?: string;
  month?: string;
  nights?: number | string;
  retopen?: string | boolean;
  /** Package departure date (legacy name kept). */
  date?: string;
  custom?: boolean;
  checkin?: string;
  country?: string;
  origin?: string;
  to?: string;
  trip?: string;
  cabin?: string;
  legs?: FlightLeg[];
  city?: string;
  dest?: string;
  stars?: string;
  service?: string;
  place?: string;
  region?: string;
  plan?: string;
  incl?: string[] | string;
  where?: string;
  pace?: string;
  hotel?: string;
  budget?: string;
  notes?: string;
  [key: string]: unknown;
}

export interface CartItem {
  uid: string;
  kind: CartKind;
  ref: string;
  d: CartData;
  addedAt: number;
}

export type DescribeLine = [IconName, string];

export interface CartDescription {
  kind: CartKind;
  kindLabel: string;
  icon: IconName;
  title: string;
  image: ImageRef;
  href: string;
  lines: DescribeLine[];
  price: number | null;
  note: string;
  paxText: string;
  dest?: string;
  custom?: boolean;
  /** Earliest date of the item (YYYY-MM-DD), for "trip starts around". */
  start: string;
}

export interface CartTotals {
  items: CartDescription[];
  subtotal: number;
  pricedCount: number;
  requestCount: number;
}
