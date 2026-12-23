import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { ApplyPage } from '@/components/visa/ApplyPage';
import { getServicePage } from '@/lib/cms/content';

// Matches REVALIDATE in src/lib/cms/api.ts
export const revalidate = 3600;

// Rendered on the first visit, then cached like the other CMS pages
export const dynamicParams = true;
export async function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ country: string; type: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country, type } = await params;
  const s = await getServicePage(`/visa/${country}/${type}`);
  return { title: s ? `Apply: ${s.name}` : 'Apply', robots: { index: false } };
}

export default async function VisaApplyPage({ params }: Props) {
  const { country, type } = await params;
  const path = `/visa/${country}/${type}`;
  const s = await getServicePage(path);
  if (!s || s.kind !== 'visa') notFound();
  if (!s.online || !s.form) redirect(path);
  return (
    <ApplyPage s={s} crumbs={[
      { label: 'Home', href: '/' }, { label: 'Visa', href: '/visa' },
      { label: s.country?.title || country, href: `/visa/${country}` }, { label: s.title, href: path }, { label: 'Apply' },
    ]} />
  );
}
