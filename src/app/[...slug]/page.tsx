import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Blocks } from '@/components/blocks/Blocks';
import { CmsPageHead } from '@/components/blocks/CmsPageHead';
import { samePath } from '@/lib/cms/api';
import { getInnerPage, getSiteContent, getStandardPagePaths } from '@/lib/cms/content';

/* Standard pages made in the CMS (About, and any page staff add under the homepage),
   at their CMS address: /about, /about/team… Explore, Visa and packages have their own routes. */
type Params = Promise<{ slug: string[] }>;

// Matches REVALIDATE in src/lib/cms/api.ts (Next.js needs a literal here)
export const revalidate = 3600;

const pathOf = (slug: string[]) => `/${slug.map(s => encodeURIComponent(decodeURIComponent(s))).join('/')}`;
/* Only addresses of published standard pages are looked up. Any other address gets "page not
   found" without a request to the CMS (the list of addresses is one cached request), so bots
   trying thousands of made-up addresses cannot turn into thousands of CMS requests. */
const load = async (slug: string[]) => {
  let path: string;
  try {
    path = pathOf(slug);
  } catch {
    return null; // malformed address
  }
  if (!(await getStandardPagePaths()).has(samePath(path))) return null;
  return getInnerPage(path, 'cms.StandardPage');
};

export async function generateStaticParams() {
  return [{ slug: ['about'] }];
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const page = await load((await params).slug);
  if (!page) return {};
  return { title: page.seoTitle || page.title, description: page.description || undefined };
}

export default async function StandardPage({ params }: { params: Params }) {
  const [page, content] = await Promise.all([load((await params).slug), getSiteContent()]);
  if (!page) notFound();
  return (
    <>
      {page.header ? <CmsPageHead header={page.header} crumb={page.title} /> : null}
      <Blocks blocks={page.body} content={content} />
    </>
  );
}
