import type { Metadata } from 'next';
import { Blocks } from '@/components/blocks/Blocks';
import { CmsPageHead } from '@/components/blocks/CmsPageHead';
import { VisaChecker } from '@/components/visa/VisaChecker';
import { getInnerPage, getSiteContent } from '@/lib/cms/content';

/* Heading and the sections below the checker are edited in the CMS (Pages → Visa);
   the checklists are in Snippets → Visa checklists. */
// Matches REVALIDATE in src/lib/cms/api.ts (Next.js needs a literal here)
export const revalidate = 60;

const getPage = () => getInnerPage('/visa', 'cms.VisaPage');

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage();
  return {
    title: page?.seoTitle || 'Visa Readiness Checker',
    description: page?.description || undefined,
  };
}

export default async function VisaPage() {
  const [page, content] = await Promise.all([getPage(), getSiteContent()]);
  return (
    <>
      {page?.header ? <CmsPageHead header={page.header} crumb={page.title} /> : null}
      <VisaChecker />
      {page ? <Blocks blocks={page.body} content={content} /> : null}
    </>
  );
}
