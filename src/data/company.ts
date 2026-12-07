/* Mock data ported verbatim from the static prototype (js/data.js).
   ALL PRICES, DATES, SEATS AND POLICIES ARE ILLUSTRATIVE SAMPLE DATA. */
import type { Company } from '@/types';

export const company: Company = {
  name: 'Dreamspree Travel & Tours',
  founded: 2014,
  phones: ['+63 917 563 9499', '+63 917 145 9661'],
  email: 'info@dreamspreetravel.com',
  address: 'Seascape Village, CCP Complex, Atang dela Rama, Pasay City, Philippines 1300',
  hours: 'Monday to Friday, 9:00 AM – 7:00 PM',
  facebook: 'https://facebook.com/dreamspreetravel'
};

/** Service names used by the enquiry form. */
export const SERVICE_LABELS: Record<string, string> = {
  tours: 'Tours & Packages', visa: 'Visa Assistance', flights: 'Flights', hotels: 'Hotels', transport: 'Private Transportation',
  cruises: 'Cruises', insurance: 'Travel Insurance', corporate: 'Corporate Travel', consult: 'Talk to a Consultant',
  booking: 'Package Booking Request', quote: 'Travel Cart Quotation',
};

export const CONTACT_CHANNELS = ['Viber', 'WhatsApp', 'Messenger', 'Phone call', 'Email'];

export const PROTOTYPE_CONSENT = 'I understand this is a prototype demonstration. No information is sent or stored. (In the live site this would link to the privacy notice.)';
