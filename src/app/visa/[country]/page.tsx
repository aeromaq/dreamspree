import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PageHead } from '@/components/layout/PageHead';
import { Icon } from '@/components/ui/Icon';
import { Picture } from '@/components/ui/Picture';
import { ServiceCards } from '@/components/visa/ServiceCards';
import { getVisaCountry } from '@/lib/cms/content';

// Matches REVALIDATE in src/lib/cms/api.ts
export const revalidate = 3600;

// Rendered on the first visit, then cached like the other CMS pages
export const dynamicParams = true;
export async function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ country: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await getVisaCountry((await params).country);
  if (!c) return { title: 'Visa not found' };
  return { title: c.seoTitle || `${c.title} visa requirements and application`, description: c.description || undefined };
}

export default async function VisaCountryPage({ params }: Props) {
  const c = await getVisaCountry((await params).country);
  if (!c) notFound();
  return (
    <>
      <PageHead
        className={c.photo ? 'page-head--image' : ''}
        media={c.photo ? <Picture id={c.photo} alt="" w={1800} h={600} q={65} eager noFade /> : undefined}
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Visa', href: '/visa' }, { label: c.title }]}
        title={<>{c.title} <span className="em">visa</span></>}
        lede={c.intro || undefined}
      />
      <section className="section">
        <div className="container service-layout">
          <div className="service-main flow">
            <div className="section-head"><div><p className="eyebrow">{c.regionLabel}</p><h2 className="display">Choose your visa</h2></div></div>
            {c.services.length ? <ServiceCards items={c.services} /> : <p className="muted">Ask a consultant about visas for {c.title}.</p>}
          </div>
          <aside className="service-aside">
            {c.lodging ? <div className="info-card"><h3>Where applications go</h3><p className="small">{c.lodging}</p></div> : null}
            {c.destinationId ? (
              <Link className="info-card info-card--link" href={`/explore?dest=${c.destinationId}`}>
                <h3>Travel packages to {c.title}</h3>
                <p className="small">See our trips, with the visa help included in the planning. <Icon name="arrowRight" /></p>
              </Link>
            ) : null}
            <Link className="info-card info-card--link" href="/visa"><h3>Another country?</h3><p className="small">See all the countries we help with. <Icon name="arrowRight" /></p></Link>
          </aside>
        </div>
      </section>
    </>
  );
}
