import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ServiceView } from '@/components/visa/ServiceView';
import { getServicePage, getVisaCountry } from '@/lib/cms/content';

// Matches REVALIDATE in src/lib/cms/api.ts
export const revalidate = 3600;

// Rendered on the first visit, then cached like the other CMS pages
export const dynamicParams = true;
export async function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ country: string; type: string }> };

const load = async (p: Props['params']) => {
  const { country, type } = await p;
  return getServicePage(`/visa/${country}/${type}`);
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = await load(params);
  if (!s) return { title: 'Visa not found' };
  return { title: s.seoTitle || `${s.name}: requirements and online application`, description: s.description || undefined };
}

export default async function VisaTypePage({ params }: Props) {
  const { country, type } = await params;
  const [s, c] = await Promise.all([load(params), getVisaCountry(country)]);
  if (!s || s.kind !== 'visa') notFound();
  return (
    <ServiceView
      s={s}
      cartId={`${country}-${type}`}
      lodging={c?.lodging}
      crumbs={[{ label: 'Home', href: '/' }, { label: 'Visa', href: '/visa' }, { label: s.country?.title || country, href: `/visa/${country}` }, { label: s.title }]}
    />
  );
}
