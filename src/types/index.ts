/* Domain types for the website. Content (destinations, packages, guides, visa
   checklists, company details, menus and page layouts) comes from the Wagtail CMS
   API and is mapped to these shapes in src/lib/cms/map.ts. */

export type TripType = 'international' | 'domestic';
export type VisaStatus = 'required' | 'visa-free' | 'check' | 'none';
export type IconName = keyof typeof import('@/components/ui/icon-paths').ICON_PATHS;

/** A CMS photo: the same picture at several widths, so the browser picks the right one. */
export interface Photo {
  src: string;
  srcSet: { src: string; width: number }[];
  width: number;
  height: number;
  alt: string;
  /** Focal point in percent, set by staff in the CMS. */
  focus?: { x: number; y: number } | null;
}

/** A CMS photo, or an Unsplash photo id for the few built-in pictures. */
export type ImageRef = Photo | string;

export interface Company {
  name: string;
  founded: number;
  phones: string[];
  email: string;
  address: string;
  hours: string;
  facebook: string;
  footerBlurb: string;
  footerNote: string;
}

export interface NavLink {
  label: string;
  href: string;
}

export interface Navigation {
  header: NavLink[];
  footer: { title: string; links: NavLink[] }[];
}

export type ServiceId = 'tours' | 'visa' | 'flights' | 'hotels' | 'transport' | 'cruises' | 'insurance' | 'corporate';

export interface Service {
  id: ServiceId;
  name: string;
  short: string;
  icon: IconName;
  image: ImageRef;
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
  image: ImageRef;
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
  images: ImageRef[];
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

/** A piece of a guide's body, as edited in the CMS. */
export type StoryBlock =
  | { type: 'text'; html: string }
  | { type: 'image'; image: Photo }
  | { type: 'quote'; quote: string; attribution: string }
  | { type: 'notice'; tone: 'info' | 'warn'; title: string; text: string }
  | { type: 'related_packages'; ids: string[] };

export interface Story {
  id: string;
  category: string;
  title: string;
  excerpt: string;
  image: ImageRef;
  readTime: string;
  date: string;
  body: StoryBlock[];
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

/** When a checklist item applies; staff pick one of these in the CMS. */
export type VisaRule =
  | 'always' | 'first_time' | 'married' | 'minors' | 'sponsored' | 'employed' | 'self_employed'
  | 'student' | 'retired' | 'unemployed' | 'not_student' | 'family' | 'business';

export interface VisaChecklistItem {
  id: string;
  label: string;
  why: string;
  showWhen: VisaRule;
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
  image: ImageRef;
  note: string;
  processing: string;
  validity: string;
  categories: VisaCategory[];
  /** Visa assistance fee per traveler in PHP, or null for "To be quoted". */
  fee: number | null;
  /** Destination id whose packages suggest this visa in the Travel Cart ('' for none). */
  destinationId: string;
}

/** A choice in the Travel Cart's visa assistance menu. */
export interface VisaOption { id: string; name: string; fee: number | null; destinationId: string }

/** The checker's fixed questions; the destinations and their checklists come from the CMS. */
export interface VisaQuestions {
  purposes: { id: string; label: string; hint: string }[];
  employment: { id: string; label: string }[];
  nationalities: string[];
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
  origins: { id: string; name: string }[];
  cabins: string[];
  hotelClass: string[];
  transportServices: TransportService[];
  cruiseRegions: string[];
  cruiseCabins: string[];
  insurancePlans: string[];
}
