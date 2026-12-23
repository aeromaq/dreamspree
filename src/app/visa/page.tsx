import type { Metadata } from 'next';
import { VisaHub } from '@/components/visa/hub/VisaHub';
import { getInnerPage, getSiteContent, getVisaPage } from '@/lib/cms/content';

/* Heading, its photo, the popular destinations and the sections at the end are edited in
   the CMS (Pages → Visa); each country is a page under it, with its visa types under that. */
// Matches REVALIDATE in src/lib/cms/api.ts (Next.js needs a literal here)
export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const visa = await getVisaPage();
  return {
    title: visa?.page.seoTitle || 'Visa and Passport Services',
    description: visa?.page.description || undefined,
  };
}

export default async function VisaPage() {
  const [visa, passport, content] = await Promise.all([getVisaPage(), getInnerPage('/passport', 'cms.PassportPage'), getSiteContent()]);
  return <VisaHub page={visa?.page || null} popular={visa?.popular || []} passportHeader={passport?.header || null} content={content} />;
}
