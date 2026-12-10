import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { PackageCard } from '@/components/cards/PackageCard';
import { PackageView, PackageViewWithQuery } from '@/components/packages/PackageView';
import { getSiteContent } from '@/lib/cms/content';

type Params = Promise<{ id: string }>;

// Matches REVALIDATE in src/lib/cms/api.ts (Next.js needs a literal here)
export const revalidate = 60;
// Packages published after the last deploy are rendered on their first visit
export const dynamicParams = true;

export async function generateStaticParams() {
  const { packages } = await getSiteContent();
  return packages.map(p => ({ id: p.id }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const p = (await getSiteContent()).packages.find(x => x.id === id);
  if (!p) return { title: 'Travel package' };
  return { title: p.title, description: p.summary };
}

export default async function PackagePage({ params }: { params: Params }) {
  const { id } = await params;
  const { packages } = await getSiteContent();
  const p = packages.find(x => x.id === id);
  if (!p) notFound();
  const related = packages.filter(x => x.id !== p.id && (x.destinationId === p.destinationId || x.category === p.category || x.type === p.type)).slice(0, 3);
  return (
    <article className="pkg-hero">
      {/* Pre-rendered with the default selection; the search query (travelers, dates) applies on load */}
      <Suspense fallback={<PackageView id={p.id} query={{}} />}>
        <PackageViewWithQuery id={p.id} />
      </Suspense>
      {related.length ? (
        <section className="section" aria-labelledby="related-title">
          <div className="container">
            <div className="section-head" data-reveal>
              <div><p className="eyebrow">You might also like</p><h2 className="display" id="related-title">Similar <span className="em">sample packages</span></h2></div>
              <div className="section-head__actions"><Link className="btn btn--ghost" href="/explore">All packages</Link></div>
            </div>
            <div className="grid grid--3">{related.map(x => <PackageCard key={x.id} p={x} />)}</div>
          </div>
        </section>
      ) : null}
    </article>
  );
}
