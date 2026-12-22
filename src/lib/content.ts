/* The site's CMS content, available to plain functions (src/lib/catalog.ts, the
   Travel Cart helpers) as well as components.

   Server: getSiteContent() (src/lib/cms/content.ts) loads it and calls setSiteContent.
   Browser: ContentProvider receives it from the root layout and calls setSiteContent
   before anything below it renders. The content is the same for every visitor, so
   one shared copy is safe; components should prefer the useSiteContent() hook. */
import type { Company, Destination, Navigation, Service, Story, TravelPackage, VisaService } from '@/types';

export interface SiteContent {
  company: Company;
  nav: Navigation;
  destinations: Destination[];
  services: Service[];
  packages: TravelPackage[];
  stories: Story[];
  /** Published visa types and passport services. */
  visa: VisaService[];
  /** Package ids in the homepage's featured grid, used for the "Recommended" sort. */
  featured: string[];
}

let current: SiteContent | null = null;

export function setSiteContent(content: SiteContent) {
  current = content;
}

export function siteContent(): SiteContent {
  if (!current) throw new Error('Site content has not been loaded');
  return current;
}
