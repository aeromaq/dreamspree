/* Server-only loaders for CMS content. Each is cached per request (React cache) on
   top of the fetch cache in ./api.ts. */
import { cache } from 'react';
import { setSiteContent, type SiteContent } from '@/lib/content';
import { cmsGet, cmsPageAt, cmsPages } from './api';
import type { CmsPage } from './blocks';
import { toBlocks, toCompany, toDestination, toNavigation, toPackage, toPage, toService, toStory, toVisaGuide } from './map';
import type { ApiBodyPage, ApiDestination, ApiInnerPage, ApiPackage, ApiService, ApiSettings, ApiStory, ApiVisaGuide } from './types';

const getHomeRaw = cache(async () => {
  const [home] = await cmsPages<ApiBodyPage>('cms.HomePage');
  if (!home) throw new Error('The CMS has no published homepage');
  return home;
});

export const getSiteContent = cache(async (): Promise<SiteContent> => {
  const [settings, destinations, services, visa, packages, stories, home] = await Promise.all([
    cmsGet<ApiSettings>('/api/v1/content/settings/'),
    cmsGet<ApiDestination[]>('/api/v1/content/destinations/'),
    cmsGet<ApiService[]>('/api/v1/content/services/'),
    cmsGet<ApiVisaGuide[]>('/api/v1/content/visa-guides/'),
    cmsPages<ApiPackage>('cms.PackagePage'),
    cmsPages<ApiStory>('cms.StoryPage', '-published'),
    getHomeRaw(),
  ]);
  const grid = toBlocks(home.body).find(b => b.type === 'package_grid');
  const content: SiteContent = {
    company: toCompany(settings.company),
    nav: toNavigation(settings.navigation),
    destinations: destinations.map(toDestination),
    services: services.map(toService),
    packages: packages.map(toPackage),
    stories: stories.map(toStory),
    visa: visa.map(toVisaGuide),
    featured: grid?.type === 'package_grid' ? grid.value.packages.filter(Boolean).map(p => p.id) : [],
  };
  setSiteContent(content);
  return content;
});

export const getHomePage = cache(async (): Promise<CmsPage> => toPage(await getHomeRaw()));

/** A page with a heading band and sections (Explore, Visa, About, other standard pages), or null. */
export const getInnerPage = cache(async (path: string, type?: string): Promise<CmsPage | null> => {
  const page = await cmsPageAt<ApiInnerPage>(path);
  if (!page || (type && page.meta.type !== type)) return null;
  return toPage(page);
});
