/* Server-only loaders for CMS content. Each is cached per request (React cache) on
   top of the fetch cache in ./api.ts. */
import { cache } from 'react';
import { setSiteContent, type SiteContent } from '@/lib/content';
import { CmsNotFound, cmsGet, cmsPageAt, cmsPagePaths, cmsPages } from './api';
import type { CmsPage } from './blocks';
import type { ServiceDetail } from '@/types';
import {
  toBlocks, toCompany, toDestination, toNavigation, toPackage, toPage, toPhoto, toPopular, toService, toServiceDetail, toStory,
  toVisaService,
} from './map';
import type {
  ApiBodyPage, ApiDestination, ApiInnerPage, ApiPackage, ApiPassportPage, ApiService, ApiServicePage, ApiSettings, ApiStory,
  ApiVisaCountryPage, ApiVisaPage, ApiVisaService,
} from './types';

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
    // An API without the visa pages yet (older deployment) lists none rather than breaking the site
    cmsGet<ApiVisaService[]>('/api/v1/content/visa-services/').catch((e: unknown) => {
      if (e instanceof CmsNotFound) return [] as ApiVisaService[];
      throw e;
    }),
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
    visa: visa.map(toVisaService),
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

/** The Visa page: its CMS page and the popular destinations picked for it. */
export const getVisaPage = cache(async () => {
  const page = await cmsPageAt<ApiVisaPage>('/visa');
  if (!page || page.meta.type !== 'cms.VisaPage') return null;
  return { page: toPage(page), popular: toPopular(page.popular) };
});

/** Website paths of every published standard page (About and any page staff add under the homepage). */
export const getStandardPagePaths = cache(() => cmsPagePaths('cms.StandardPage'));

/** A country under /visa, with its visa types, or null. */
export const getVisaCountry = cache(async (slug: string) => {
  const p = await cmsPageAt<ApiVisaCountryPage>(`/visa/${slug}`);
  if (!p || p.meta.type !== 'cms.VisaCountryPage') return null;
  return {
    title: p.title, slug: p.meta.slug, path: `/visa/${p.meta.slug}`, region: p.region, regionLabel: p.region_label,
    intro: p.intro, lodging: p.lodging, photo: toPhoto(p.photo, ''), destinationId: p.destination?.id || '',
    services: p.services, seoTitle: p.meta.seo_title || '', description: p.meta.search_description || p.intro,
  };
});

/** A visa type (/visa/<country>/<type>) or passport service (/passport/<service>) page, or null. */
export const getServicePage = cache(async (path: string): Promise<ServiceDetail | null> => {
  const p = await cmsPageAt<ApiServicePage>(path);
  if (!p || (p.meta.type !== 'cms.VisaTypePage' && p.meta.type !== 'cms.PassportServicePage')) return null;
  return { ...toServiceDetail(p), path };
});

export const getPassportPage = cache(async () => {
  const p = await cmsPageAt<ApiPassportPage>('/passport');
  if (!p || p.meta.type !== 'cms.PassportPage') return null;
  return { ...toPage(p), services: p.services };
});
