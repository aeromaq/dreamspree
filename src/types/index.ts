/* Domain types for the Dreamspree mock data. They mirror what the Wagtail API
   will return later, so components can switch from mock data to the CMS without
   changing their props. */

export type TripType = 'international' | 'domestic';
export type VisaStatus = 'required' | 'visa-free' | 'check' | 'none';
export type IconName = keyof typeof import('@/components/ui/icon-paths').ICON_PATHS;

export interface Company {
  name: string;
  founded: number;
  phones: string[];
  email: string;
  address: string;
  hours: string;
  facebook: string;
}

export type ServiceId = 'tours' | 'visa' | 'flights' | 'hotels' | 'transport' | 'cruises' | 'insurance' | 'corporate';

export interface Service {
  id: ServiceId;
  name: string;
  short: string;
  icon: IconName;
  image: string;
  blurb: string;
  flow: 'packages' | 'visa' | 'enquiry';
}

export interface Destination {
  id: string;
  airport: string;
  name: string;
  country: string;
  type: TripType;
  region: string;
  tagline: string;
  blurb: string;
  image: string;
  visa: VisaStatus;
  bestTime: string;
}

export interface Faq {
  q: string;
  a: string;
}

export interface ItineraryDay {
  day: number;
  title: string;
  desc: string;
  items: string[];
}

export interface Departure {
  date: string;
  note?: string;
}

/** A departure a traveler can still book, with its computed return date. */
export interface BookableDeparture extends Departure {
  ret: string;
}

export interface TravelPackage {
  id: string;
  validUntil: string;
  airport: string;
  title: string;
  destinationId: string;
  destination: string;
  country: string;
  type: TripType;
  region: string;
  category: string;
  duration: { days: number; nights: number };
  priceFrom: number;
  childRate: number;
  groupSize: string;
  images: string[];
  summary: string;
  highlights: string[];
  inclusions: string[];
  exclusions: string[];
  itinerary: ItineraryDay[];
  accommodation: string;
  preparation: string[];
  cancellation: string;
  faqs: Faq[];
  departures: Departure[];
  visaNote: string;
}

export interface Story {
  id: string;
  category: string;
  title: string;
  excerpt: string;
  image: string;
  readTime: string;
  date: string;
  /** Trusted, hand-written editorial HTML from the mock data (later: CMS rich text). */
  body: string;
}

export interface VisaAnswers {
  purpose: string;
  period: string;
  nationality: string;
  employment: string;
  visitedBefore: boolean;
  married: boolean;
  minors: boolean;
  sponsored: boolean;
}

export interface VisaChecklistItem {
  id: string;
  label: string;
  why: string;
  cond?: (a: VisaAnswers) => boolean;
  review?: boolean;
}

export interface VisaCategory {
  id: string;
  name: string;
  icon: IconName;
  items: VisaChecklistItem[];
}

export interface VisaDestination {
  id: string;
  name: string;
  image: string;
  note: string;
  processing: string;
  validity: string;
  categories: VisaCategory[];
}

export interface VisaData {
  purposes: { id: string; label: string; hint: string }[];
  employment: { id: string; label: string }[];
  nationalities: string[];
  destinations: VisaDestination[];
}

export interface EnquiryPrefill {
  service?: string;
  destination?: string;
  title?: string;
  subtitle?: string;
  message?: string;
  cta?: string;
  travelers?: number;
  date?: string;
  /** Rows shown in the summary box above the form. */
  summary?: { label: string; value: string; total?: boolean }[];
}

export interface Campaign {
  id: string;
  label: string;
  eyebrow: string;
  title: string;
  accent: string;
  lede: string;
  image: string;
  alt: string;
  priceFrom?: number;
  primary: { label: string; href: string };
  secondary?: { label: string; href?: string; enquiry?: EnquiryPrefill };
}

export interface Airport {
  code: string;
  city: string;
  country: string;
  name: string;
}

export interface PlaceOption {
  label: string;
}

export type CartKind = 'package' | 'visa' | 'flight' | 'hotel' | 'transport' | 'cruise' | 'insurance' | 'custom';

export interface TransportService {
  id: string;
  label: string;
  legacy?: string[];
  dates: 'single' | 'range';
  labels: { depart: string; ret?: string };
  blurb: string;
}

export interface CartCatalog {
  kinds: Record<CartKind, { label: string; icon: IconName; blurb?: string }>;
  customIncludes: { id: string; label: string; icon: IconName }[];
  travelStyles: string[];
  visa: { id: string; name: string; fee: number | null; destinationId?: string }[];
  origins: { id: string; name: string }[];
  cabins: string[];
  hotelClass: string[];
  transportServices: TransportService[];
  cruiseRegions: string[];
  cruiseCabins: string[];
  insurancePlans: string[];
}
