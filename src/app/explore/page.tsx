import type { Metadata } from 'next';
import { ExploreCatalogue, type ExploreQuery } from '@/components/explore/ExploreCatalogue';
import { PageHead } from '@/components/layout/PageHead';
import { CustomTripButton } from '@/components/ui/CustomTripButton';
import { img } from '@/lib/images';
import { param, type SearchParams } from '@/lib/search-params';

export const metadata: Metadata = {
  title: 'Explore destinations & travel packages',
  description: 'Browse curated Dreamspree sample packages for Japan, South Korea, Taiwan, Hong Kong, Vietnam, Boracay, Palawan, Siargao, Cebu and Bohol. Filter by budget, duration and travel type.',
};

const MORE: [string, [string, string][]][] = [
  ['Philippines', [['Batanes', 'Batanes, Philippines'], ['Davao', 'Davao, Philippines'], ['Camiguin', 'Camiguin, Philippines'], ['Siquijor', 'Siquijor, Philippines']]],
  ['Land tours', [['Zambales', 'Zambales, Philippines'], ['Bicol', 'Bicol, Philippines'], ['Puerto Galera', 'Puerto Galera, Philippines'], ['Batangas', 'Batangas, Philippines'], ['Ilocos', 'Ilocos, Philippines'], ['Baguio', 'Baguio, Philippines'], ['Sagada', 'Sagada, Philippines'], ['La Union', 'La Union, Philippines'], ['Cagbalete', 'Cagbalete, Philippines'], ['Baler', 'Baler, Philippines']]],
  ['Asia', [['Singapore', 'Singapore'], ['Indonesia', 'Indonesia'], ['Thailand', 'Thailand'], ['Malaysia', 'Malaysia']]],
  ['Europe', [['Türkiye', 'Türkiye']]],
];

export default async function ExplorePage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const p = (k: string) => param(sp, k);
  const query: ExploreQuery = {
    q: p('q'), dest: p('dest'), type: p('type'), sort: p('sort'), pax: p('pax'), date: p('date'),
    adults: p('adults'), children: p('children'), group: p('group') === '1',
    when: p('when'), depart: p('depart'), ret: p('ret'), month: p('month'), nights: p('nights'),
  };
  return (
    <>
      <PageHead
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Explore' }]}
        title={<>Explore destinations <span className="em">&amp; packages</span></>}
        lede="Ten destinations with every sample package, its inclusions and starting price up front. Filter, compare and save to your Trip Builder."
        actions={<><span className="badge badge--demo">Sample prices in PHP</span><CustomTripButton>Build a custom trip</CustomTripButton></>}
      />

      {/* Remount when a link brings new search parameters (filters are client state) */}
      <ExploreCatalogue key={JSON.stringify(query)} query={query} />

      <section className="section section--alt section--tight" aria-labelledby="more-dest-title">
        <div className="container">
          <div className="section-head" data-reveal><div><p className="eyebrow">More destinations</p><h2 className="display" id="more-dest-title">Arranged on <span className="em">request</span></h2><p className="lede">Beyond the sample packages above, our consultants plan trips to these destinations too. Pick one to start a custom trip: add your dates and what to include.</p></div></div>
          <div className="more-dest">
            {MORE.map(([group, items]) => (
              <div className="more-dest__group" key={group}>
                <h3>{group}</h3>
                <div className="cluster" style={{ gap: 6 }}>{items.map(([label, where]) => <CustomTripButton key={where} className="chip" where={where}>{label}</CustomTripButton>)}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container">
          <div className="cta-band" data-reveal>
            {/* eslint-disable-next-line @next/next/no-img-element -- decorative background */}
            <img src={img('1522202176988-66273c2fd55f', 1600, 800, 60)} alt="" loading="lazy" decoding="async" aria-hidden="true" />
            <div className="cta-band__grid"><div><p className="eyebrow">Can&apos;t see the trip you want?</p><h2 className="display">Every package here is a <span className="em">starting point.</span></h2><p className="lede" style={{ margin: '1rem 0 1.5rem' }}>Choose the destination, dates and what to include, and a consultant designs a custom itinerary with the same transparent inclusions.</p><CustomTripButton className="btn btn--lime btn--lg">Build a custom trip</CustomTripButton></div></div>
          </div>
        </div>
      </section>
    </>
  );
}
