/* Mock data ported verbatim from the static prototype (js/data.js).
   ALL PRICES, DATES, SEATS AND POLICIES ARE ILLUSTRATIVE SAMPLE DATA. */
import type { CartCatalog } from '@/types';

/* ---------- Travel Cart catalogue ----------
   What a traveler can add to the Travel Cart besides packages. Every price is
   optional: leave `fee` null and the item shows "To be quoted" by a
   consultant. Fees shown are SAMPLE DATA. */
export const cartCatalog: CartCatalog = {
  kinds: {
    package: { label: 'Package', icon: 'compass' },
    visa: { label: 'Visa assistance', icon: 'passport', blurb: 'Checklist, appointment booking and document review.' },
    flight: { label: 'Flights', icon: 'plane', blurb: 'Fares found and booked by your consultant.' },
    hotel: { label: 'Hotel', icon: 'bed', blurb: 'Hand-picked stays to match your package.' },
    transport: { label: 'Transport', icon: 'car', blurb: 'Airport transfers, day tours and private vans.' },
    cruise: { label: 'Cruise', icon: 'ship', blurb: 'Cruise itineraries with pre- and post-cruise plans.' },
    insurance: { label: 'Travel insurance', icon: 'shield', blurb: 'Cover explained in plain language before you fly.' },
    custom: { label: 'Custom trip', icon: 'sparkles', blurb: 'Tell us what to include and a consultant designs the trip.' }
  },
  // What a custom trip can include (the traveler ticks what they want)
  customIncludes: [
    { id: 'flights', label: 'Flights', icon: 'plane' },
    { id: 'flight-reservation', label: 'Flight reservation (for visa)', icon: 'file' },
    { id: 'hotel', label: 'Hotel', icon: 'bed' },
    { id: 'airport-transfers', label: 'Airport transfers', icon: 'car' },
    { id: 'city-tour', label: 'City tour', icon: 'map' },
    { id: 'activities', label: 'Activities & day tours', icon: 'compass' },
    { id: 'theme-parks', label: 'Theme park tickets', icon: 'star' },
    { id: 'island-hopping', label: 'Island hopping', icon: 'sun' },
    { id: 'private-car', label: 'Private car with driver', icon: 'car' },
    { id: 'visa', label: 'Visa assistance', icon: 'passport' },
    { id: 'insurance', label: 'Travel insurance', icon: 'shield' },
    { id: 'meals', label: 'Meals', icon: 'tag' }
  ],
  travelStyles: ['Relaxed', 'Balanced', 'Packed itinerary'],
  visa: [
    { id: 'japan', name: 'Japan', fee: 2500, destinationId: 'japan' },
    { id: 'korea', name: 'South Korea', fee: 2000, destinationId: 'south-korea' },
    { id: 'schengen', name: 'Schengen (Europe)', fee: null },
    { id: 'other', name: 'Another country', fee: null }
  ],
  origins: [
    { id: 'MNL', name: 'Manila (MNL)' }, { id: 'CEB', name: 'Cebu (CEB)' }, { id: 'CRK', name: 'Clark (CRK)' }, { id: 'DVO', name: 'Davao (DVO)' }, { id: 'ILO', name: 'Iloilo (ILO)' }
  ],
  cabins: ['Economy', 'Premium economy', 'Business'],
  hotelClass: ['Any', '3-star', '4-star', '5-star'],
  /* Transport services. dates: 'single' needs one date; 'range' needs a start and an end.
     labels name the two date fields for that service. */
  transportServices: [
    { id: 'airport-transfer', label: 'Airport transfer', dates: 'single', labels: { depart: 'Pick-up date' }, blurb: 'Airport to hotel, or hotel to airport' },
    { id: 'city-transfer', label: 'Intercity transfer', dates: 'single', labels: { depart: 'Travel date' }, blurb: 'A one-way private ride from one city to another' },
    { id: 'day-tour', label: 'Day tour', legacy: ['Day tour with driver'], dates: 'single', labels: { depart: 'Tour date' }, blurb: 'A car or van with driver for a day of sightseeing' },
    { id: 'private-car', label: 'Car with driver', dates: 'range', labels: { depart: 'Start date', ret: 'End date' }, blurb: 'A private car with driver, by the day' },
    { id: 'rental-car', label: 'Self-drive rental', dates: 'range', labels: { depart: 'Pick-up date', ret: 'Drop-off date' }, blurb: 'Self-drive rental car. An international driving permit may be needed abroad' },
    { id: 'private-van', label: 'Private van', legacy: ['Multi-day private van'], dates: 'range', labels: { depart: 'Start date', ret: 'End date' }, blurb: 'A van with driver, by the day, for families and small groups' },
    { id: 'coach', label: 'Coach or bus', dates: 'range', labels: { depart: 'Start date', ret: 'End date' }, blurb: 'Tourist coaches with driver for large groups and events' }
  ],
  cruiseRegions: ['Asia & Japan', 'Mediterranean', 'Caribbean', 'Alaska', 'Somewhere else'],
  cruiseCabins: ['Inside', 'Ocean view', 'Balcony', 'Suite'],
  insurancePlans: ['Standard cover', 'Comprehensive cover']
};
