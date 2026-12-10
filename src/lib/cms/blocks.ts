/* Page sections as staff build them in the CMS (the block library in the API's
   apps/cms/blocks.py). Field names follow the API; photos are already mapped to
   the website's Photo shape. Grids carry only ids: the cards are drawn from the
   full catalogue, so a package card looks the same wherever it appears. */
import type { EnquiryPrefill, IconName, Photo } from '@/types';

export type ActionKind = 'link' | 'consult' | 'enquiry' | 'custom_trip' | 'call';
export type ActionStyle = 'primary' | 'lime' | 'dark' | 'ghost' | 'ghost_light' | 'chip';

export interface Action {
  label: string;
  action: ActionKind;
  href: string;
  style: ActionStyle;
  large: boolean;
  enquiry?: Pick<EnquiryPrefill, 'service' | 'destination' | 'title' | 'message'>;
  where?: string;
}

export interface Heading { eyebrow: string; title: string; accent: string; lede: string }
export interface SectionSettings { theme: 'default' | 'sand' | 'alt' | 'dark'; tight: boolean; anchor: string }
export interface Feature { icon: IconName; title: string; text: string }
export interface TitledText { title: string; text: string }
export interface Notice { tone: 'info' | 'warn'; title: string; text: string }
export interface SideCard { title: string; points: string[]; note: string }
type Ref = { id: string };

export interface HeroSlide {
  tab_label: string; eyebrow: string; title: string; accent: string; lede: string;
  image: Photo | null; price_from: number | null; buttons: Action[];
}

interface Sectioned { settings: SectionSettings; heading: Heading }

export interface BlockValues {
  hero_carousel: { slides: HeroSlide[]; autoplay_seconds: number };
  search_panel: { default_tab: 'tours' | 'custom' | 'visa' | 'flights' | 'hotels' };
  feature_row: { features: Feature[] };
  destination_grid: Sectioned & { actions: Action[]; destinations: Ref[] };
  package_grid: Sectioned & { badge: string; actions: Action[]; packages: Ref[] };
  service_grid: Sectioned & { services: Ref[] };
  story_grid: Sectioned & { stories: Ref[] };
  split_feature: Sectioned & {
    body: string; features: Feature[]; actions: Action[]; main_image: Photo | null; small_image: Photo | null;
    tag_icon: IconName; tag_title: string; tag_text: string; image_side: 'left' | 'right';
  };
  numbered_cards_band: Sectioned & { actions: Action[]; note: string; cards: TitledText[] };
  custom_trip: Sectioned & { points: string[] };
  steps: Sectioned & { centered: boolean; steps: Feature[] };
  feature_grid: Sectioned & { features: Feature[] };
  value_grid: Sectioned & { values: Feature[] };
  statement_cards: Sectioned & { cards: { icon: IconName; label: string; tagline: string; text: string }[] };
  checklist_steps: Sectioned & { badge: string; items: TitledText[]; notice: Notice };
  cta_band: Sectioned & { actions: Action[]; note: string; card: SideCard; background_image: Photo | null };
  contact: Sectioned & { actions: Action[]; card: SideCard };
  chip_groups: Sectioned & { groups: { title: string; chips: Action[] }[]; note: string };
  rich_text: Sectioned & { body: string };
  notice: { settings: SectionSettings; notice: Notice };
}

export type BlockType = keyof BlockValues;
export type Block = { [K in BlockType]: { type: K; id: string; value: BlockValues[K] } }[BlockType];
export type BlockOf<K extends BlockType> = Extract<Block, { type: K }>;

export const BLOCK_TYPES = new Set<string>([
  'hero_carousel', 'search_panel', 'feature_row', 'destination_grid', 'package_grid', 'service_grid', 'story_grid',
  'split_feature', 'numbered_cards_band', 'custom_trip', 'steps', 'feature_grid', 'value_grid', 'statement_cards',
  'checklist_steps', 'cta_band', 'contact', 'chip_groups', 'rich_text', 'notice',
] satisfies BlockType[]);

/** The heading band at the top of inner pages. */
export interface PageHeader {
  title: string;
  accent: string;
  lede: string;
  image: Photo | null;
  style: 'light' | 'dark';
  badges: string[];
  actions: Action[];
}

/** A CMS page the website draws from blocks. */
export interface CmsPage {
  title: string;
  seoTitle: string;
  description: string;
  header: PageHeader | null;
  body: Block[];
}
