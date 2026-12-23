import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Blocks } from '@/components/blocks/Blocks';
import { CmsPageHead } from '@/components/blocks/CmsPageHead';
import { ServiceCards } from '@/components/visa/ServiceCards';
import { getPassportPage, getSiteContent } from '@/lib/cms/content';

// Matches REVALIDATE in src/lib/cms/api.ts
export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPassportPage();
  return { title: page?.seoTitle || 'Passport Services', description: page?.description || undefined };
}

export default async function PassportPage() {
  const [page, content] = await Promise.all([getPassportPage(), getSiteContent()]);
  if (!page) notFound();
  return (
    <>
      {page.header ? <CmsPageHead header={page.header} crumb={page.title} /> : null}
      <section className="section">
        <div className="container">
          <div className="section-head"><div><p className="eyebrow">Philippine passport</p><h2 className="display">What do you need?</h2></div></div>
          <ServiceCards items={page.services} />
        </div>
      </section>
      <Blocks blocks={page.body} content={content} />
    </>
  );
}
