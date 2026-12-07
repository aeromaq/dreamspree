/* Mock data ported verbatim from the static prototype (js/data.js).
   ALL PRICES, DATES, SEATS AND POLICIES ARE ILLUSTRATIVE SAMPLE DATA. */
import type { Service } from '@/types';

export const services: Service[] = [
  { id: 'tours', name: 'Tours & Packages', short: 'Packages', icon: 'compass', image: '1518509562904-e7ef99cdcc86', blurb: 'Curated domestic and international itineraries with transparent inclusions.', flow: 'packages' },
  { id: 'visa', name: 'Visa Assistance', short: 'Visa', icon: 'passport', image: '1517400508447-f8dd518b86db', blurb: 'Guided checklists and consultant support from application to approval.', flow: 'visa' },
  { id: 'flights', name: 'Flights', short: 'Flights', icon: 'plane', image: '1436491865332-7a61a109cc05', blurb: 'Domestic and international fares booked by a consultant who knows your whole trip.', flow: 'enquiry' },
  { id: 'hotels', name: 'Hotels', short: 'Hotels', icon: 'bed', image: '1566073771259-6a8506099945', blurb: 'Hand-picked 3 to 5-star stays, resorts and vacation rentals.', flow: 'enquiry' },
  { id: 'transport', name: 'Private Transportation', short: 'Transport', icon: 'car', image: '1469854523086-cc02fe5d8800', blurb: 'Vetted vehicles and drivers for transfers, day trips and group tours.', flow: 'enquiry' },
  { id: 'cruises', name: 'Cruises', short: 'Cruises', icon: 'ship', image: '1548574505-5e239809ee19', blurb: 'Cruise itineraries with personalised pre- and post-cruise planning.', flow: 'enquiry' },
  { id: 'insurance', name: 'Travel Insurance', short: 'Insurance', icon: 'shield', image: '1554224155-6726b3ff858f', blurb: 'Comprehensive cover explained in plain language before you fly.', flow: 'enquiry' },
  { id: 'corporate', name: 'Corporate Travel', short: 'Corporate', icon: 'briefcase', image: '1542744173-8e7e53415bb0', blurb: 'Structured group and business travel with a dedicated consultant.', flow: 'enquiry' }
];
