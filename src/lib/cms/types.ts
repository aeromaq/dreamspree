/* What the CMS API returns (snake_case, as sent). src/lib/cms/map.ts turns these
   into the website's own types. */
import type { IconName, TripType, VisaRule, VisaStatus } from '@/types';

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

export interface ApiVisaGuide {
  id: string; name: string; image: ApiImage | null; note: string; processing: string; validity: string;
  fee: number | null; destination: string | null;
  categories: {
    key: string; name: string; icon: IconName;
    items: { key: string; label: string; why: string; show_when: VisaRule; review: boolean }[];
  }[];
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
