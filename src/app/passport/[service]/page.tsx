import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ServiceView } from '@/components/visa/ServiceView';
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
  if (!s) return { title: 'Passport service not found' };
  return { title: s.seoTitle || `${s.name}: requirements and online application`, description: s.description || undefined };
}

export default async function PassportServicePage({ params }: Props) {
  const { service } = await params;
  const s = await getServicePage(`/passport/${service}`);
  if (!s || s.kind !== 'passport') notFound();
  return (
    <ServiceView s={s} cartId={`passport-${service}`}
      crumbs={[{ label: 'Home', href: '/' }, { label: 'Passport', href: '/passport' }, { label: s.title }]} />
  );
}
