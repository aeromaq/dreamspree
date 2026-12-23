/* What the CMS API returns (snake_case, as sent). src/lib/cms/map.ts turns these
   into the website's own types. */
import type { FormFieldKind, IconName, TripType, VisaRule, VisaStatus } from '@/types';

export interface ApiImage {
  id: number;
  alt: string;
  width: number;
  height: number;
  url: string;
  srcset: { url: string; width: number; height: number }[];
  focus: { x: number; y: number } | null;
}

export interface ApiPage {
  id: number;
  title: string;
  meta: { type: string; slug: string; seo_title: string; search_description: string; html_url: string | null };
}

export interface ApiPageList<T> {
  meta: { total_count: number };
  items: T[];
}

export interface ApiDestination {
  id: string; name: string; country: string; type: TripType; region: string; airport: string;
  tagline: string; blurb: string; visa: VisaStatus; best_time: string; image: ApiImage | null;
}

export interface ApiService {
  id: string; name: string; short: string; icon: IconName; blurb: string;
  flow: 'packages' | 'visa' | 'enquiry'; image: ApiImage | null;
}

export interface ApiPackage extends ApiPage {
  destination: ApiDestination | null;
  category: string; airport: string; days: number; nights: number; price_from: number; child_rate: number;
  group_size: string; valid_until: string | null; summary: string; gallery: (ApiImage | null)[];
  highlights: string[]; inclusions: string[]; exclusions: string[];
  itinerary: { day: number; title: string; description: string; items: string[] }[];
  accommodation: string; preparation: string[]; cancellation: string; visa_note: string;
  faqs: { question: string; answer: string }[];
  departures: { date: string; note: string }[];
}

export type ApiStoryBlock =
  | { type: 'text'; value: string }
  | { type: 'image'; value: ApiImage | null }
  | { type: 'quote'; value: { quote: string; attribution: string } }
  | { type: 'notice'; value: { tone: 'info' | 'warn'; title: string; text: string } }
  | { type: 'related_packages'; value: ({ id: string } | null)[] };

export interface ApiStory extends ApiPage {
  category: string; excerpt: string; image: ApiImage | null; read_time: string; published: string | null;
  body: ApiStoryBlock[];
}

export interface ApiVisaItem {
  key: string; label: string; why: string; show_when: VisaRule; review: boolean; upload: '' | 'optional' | 'required';
}

export interface ApiVisaCategory { key: string; name: string; icon: IconName; items: ApiVisaItem[] }

export interface ApiCountryCard { title: string; slug: string; path: string; region: string; region_label: string }

/** A visa type or passport service in the short list form (/api/v1/content/visa-services/). */
export interface ApiVisaService {
  id: string; kind: 'visa' | 'passport'; title: string; name: string; path: string; summary: string;
  fee: number | null; processing: string; validity: string; online: boolean;
  country: ApiCountryCard | null; destination: string | null;
}

export interface ApiFormField {
  key: string; label: string; kind: FormFieldKind; required: boolean; help: string; options: string[];
  width: 'half' | 'full'; show_if: { key: string; value: string } | null;
}

export interface ApiApplicationForm {
  id: string; name: string; intro: string; declaration: string[];
  sections: { key: string; title: string; intro: string; fields: ApiFormField[] }[];
}

/** A visa type or passport service page. */
export interface ApiServicePage extends ApiPage {
  summary: string; service_fee: number | null; government_fee: string; processing: string; validity: string;
  requirements: ApiVisaCategory[]; how_to_apply: { title: string; text: string }[]; notes: string[];
  faqs: { question: string; answer: string }[]; application_form: ApiApplicationForm | null; online: boolean;
  country?: (ApiCountryCard & { destination: string | null; photo: ApiImage | null }) | null;
}

export interface ApiServiceCard {
  id: string; kind: 'visa' | 'passport'; title: string; path: string; summary: string;
  fee: number | null; processing: string; validity: string; online: boolean;
}

export interface ApiVisaCountryPage extends ApiPage {
  region: string; region_label: string; intro: string; lodging: string; photo: ApiImage | null;
  destination: ApiDestination | null; services: ApiServiceCard[];
}

export interface ApiSettings {
  company: {
    name: string; founded: number; phones: string[]; email: string; address: string; office_hours: string;
    facebook_url: string; footer_blurb: string; footer_note: string;
  };
  navigation: { header: { label: string; href: string }[]; footer: { title: string; links: { label: string; href: string }[] }[] };
}

export interface ApiStreamBlock {
  type: string;
  value: unknown;
  id?: string;
}

/** The heading band of inner pages (Explore, Visa, About and other standard pages). */
export interface ApiHeaderFields {
  header_title: string; header_accent: string; header_lede: string; header_image: ApiImage | null;
  header_style: 'light' | 'dark'; header_badges: string[]; header_actions: unknown[];
}

export interface ApiBodyPage extends ApiPage {
  body: ApiStreamBlock[];
}

export interface ApiInnerPage extends ApiBodyPage, ApiHeaderFields {}

export interface ApiPassportPage extends ApiInnerPage { services: ApiServiceCard[] }

/** A country picked in the CMS for the photo grid at the top of /visa. */
export interface ApiPopularCountry extends ApiCountryCard {
  photo: ApiImage | null; services: ApiServiceCard[];
}

export interface ApiVisaPage extends ApiInnerPage { popular?: ApiPopularCountry[] }
