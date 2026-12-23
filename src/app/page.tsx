import type { Metadata } from 'next';
import { Blocks } from '@/components/blocks/Blocks';
import { getHomePage, getSiteContent } from '@/lib/cms/content';

/* The homepage is built from the sections staff arrange in the CMS (Pages → Home). */
// Matches REVALIDATE in src/lib/cms/api.ts (Next.js needs a literal here)
export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const page = await getHomePage();
  return page.description ? { description: page.description } : {};
}

export default async function HomePage() {
  const [page, content] = await Promise.all([getHomePage(), getSiteContent()]);
  return <Blocks blocks={page.body} content={content} />;
}
