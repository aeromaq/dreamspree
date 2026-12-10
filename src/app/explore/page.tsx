import type { Metadata } from 'next';
import { Blocks } from '@/components/blocks/Blocks';
import { CmsPageHead } from '@/components/blocks/CmsPageHead';
import { ExploreCatalogue, type ExploreQuery } from '@/components/explore/ExploreCatalogue';
import { getInnerPage, getSiteContent } from '@/lib/cms/content';
import { param, type SearchParams } from '@/lib/search-params';

/* Heading and the sections below the catalogue are edited in the CMS (Pages → Explore). */
const getPage = () => getInnerPage('/explore', 'cms.ExplorePage');

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage();
  return {
    title: page?.seoTitle || 'Explore destinations & travel packages',
    description: page?.description || undefined,
  };
}

export default async function ExplorePage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const p = (k: string) => param(sp, k);
  const query: ExploreQuery = {
    q: p('q'), dest: p('dest'), type: p('type'), sort: p('sort'), pax: p('pax'), date: p('date'),
    adults: p('adults'), children: p('children'), group: p('group') === '1',
    when: p('when'), depart: p('depart'), ret: p('ret'), month: p('month'), nights: p('nights'),
  };
  const [page, content] = await Promise.all([getPage(), getSiteContent()]);
  return (
    <>
      {page?.header ? <CmsPageHead header={page.header} crumb="Explore" /> : null}

      {/* Remount when a link brings new search parameters (filters are client state) */}
      <ExploreCatalogue key={JSON.stringify(query)} query={query} />

      {page ? <Blocks blocks={page.body} content={content} /> : null}
    </>
  );
}
