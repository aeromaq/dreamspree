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

type Props = { params: Promise<{ service: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = await getServicePage(`/passport/${(await params).service}`);
  return { title: s ? `Apply: ${s.name}` : 'Apply', robots: { index: false } };
}

export default async function PassportApplyPage({ params }: Props) {
  const path = `/passport/${(await params).service}`;
  const s = await getServicePage(path);
  if (!s || s.kind !== 'passport') notFound();
  if (!s.online || !s.form) redirect(path);
  return (
    <ApplyPage s={s} crumbs={[{ label: 'Home', href: '/' }, { label: 'Passport', href: '/passport' }, { label: s.title, href: path }, { label: 'Apply' }]} />
  );
}
