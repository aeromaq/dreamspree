import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Blocks } from '@/components/blocks/Blocks';
import { CmsPageHead } from '@/components/blocks/CmsPageHead';
import { getInnerPage, getSiteContent } from '@/lib/cms/content';

/* Standard pages made in the CMS (About, and any page staff add under the homepage),
   at their CMS address: /about, /about/team… Explore, Visa and packages have their own routes. */
type Params = Promise<{ slug: string[] }>;

// Matches REVALIDATE in src/lib/cms/api.ts (Next.js needs a literal here)
export const revalidate = 60;

const pathOf = (slug: string[]) => `/${slug.map(s => encodeURIComponent(decodeURIComponent(s))).join('/')}`;
const load = (slug: string[]) => getInnerPage(pathOf(slug), 'cms.StandardPage');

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
