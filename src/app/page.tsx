import Link from 'next/link';
import { DestinationCard } from '@/components/cards/DestinationCard';
import { PackageCard } from '@/components/cards/PackageCard';
import { ServiceCard } from '@/components/cards/ServiceCard';
import { StoryCard } from '@/components/cards/StoryCard';
import { CustomTripCard } from '@/components/home/CustomTripBand';
import { HeroCarousel } from '@/components/home/HeroCarousel';
import { SearchWidget } from '@/components/home/SearchWidget';
import { ConsultButton } from '@/components/ui/ConsultButton';
import { Icon } from '@/components/ui/Icon';
import { Picture } from '@/components/ui/Picture';
import { company } from '@/data/company';
import { destinations } from '@/data/destinations';
import { featuredIds } from '@/data/packages';
import { services } from '@/data/services';
import { stories } from '@/data/stories';
import { getPackage } from '@/lib/catalog';
import { img } from '@/lib/images';
import type { IconName } from '@/types';

const TRUST: [IconName, string, string][] = [
  ['history', 'Since 2014', 'Twelve years designing trips for Filipino travelers, from solo first-timers to large groups.'],
  ['passport', 'Visa, start to finish', 'Checklist, document review and appointment booking handled with you, not left to you.'],
  ['headset', 'Human consultants', 'One named consultant knows your whole trip, from first message to flight home.'],
  ['shield', 'Transparent inclusions', 'Every package lists what is in, what is out and what it costs before you enquire.'],
];
const WHY: [IconName, string, string][] = [
  ['sparkles', 'Curated, not endless', 'A focused list of packages we would happily send our own families on.'],
  ['passport', 'Visa support through the journey', 'The visa is the hardest step for Filipino travelers. We make it the first thing we help with.'],
  ['userCheck', 'Partners we check first', 'We are proposing a written Dreamspree Verified standard so you can see how a partner was vetted before you book.'],
];
const STEPS: [IconName, string, string][] = [
  ['compass', 'Discover your destination', 'Browse ten destinations with honest notes on visas, seasons and what each trip feels like.'],
  ['luggage', 'Find your ideal package', 'Filter by budget, duration and travel style, then compare inclusions side by side.'],
  ['headset', 'Plan with Dreamspree', 'Request a booking or a combined quotation. A consultant confirms dates, visa steps and the final price.'],
  ['sun', 'Enjoy your journey', 'Travel with vouchers, a day-by-day plan and a consultant one message away.'],
];

const Feature = ({ icon, title, text }: { icon: IconName; title: string; text: string }) => (
  <div className="feature"><div className="feature__icon"><Icon name={icon} /></div><div><h3>{title}</h3><p>{text}</p></div></div>
);
const Check = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>;
const Arrow = () => <Icon name="arrowRight" className="arrow" />;

export default function HomePage() {
  const featured = featuredIds.map(id => getPackage(id)).filter(p => p !== undefined);
  const phone = company.phones[0];
  return (
    <>
      <HeroCarousel />

      <div className="container"><SearchWidget /></div>

      <div className="container">
        <div className="trust-row" data-stagger>
          {TRUST.map(([i, t, p]) => <Feature key={t} icon={i} title={t} text={p} />)}
        </div>
      </div>

      <section className="section" id="destinations" aria-labelledby="dest-title">
        <div className="container">
          <div className="section-head" data-reveal>
            <div><p className="eyebrow">Popular destinations</p><h2 className="display" id="dest-title">Where Filipino travelers are going <span className="em">this season</span></h2></div>
            <div className="section-head__actions"><Link className="btn btn--ghost" href="/explore">All destinations <Arrow /></Link></div>
          </div>
          <div className="dest-grid" data-stagger>{destinations.map(d => <DestinationCard key={d.id} d={d} />)}</div>
        </div>
      </section>

      <section className="section section--sand" id="featured" aria-labelledby="feat-title">
        <div className="container">
          <div className="section-head" data-reveal>
            <div><p className="eyebrow">Featured travel packages</p><h2 className="display" id="feat-title">Curated trips with <span className="em">nothing hidden</span></h2><p className="lede">Duration, departure dates, inclusions and a starting price where one is published. Add any package to your Travel Cart with visa help, flights or a hotel.</p></div>
            <div className="section-head__actions"><span className="badge badge--demo">Sample prices in PHP</span><Link className="btn btn--primary" href="/explore">Browse all packages</Link></div>
          </div>
          <div className="grid grid--3" data-stagger>{featured.map(p => <PackageCard key={p.id} p={p} />)}</div>
        </div>
      </section>

      <section className="section" id="why" aria-labelledby="why-title">
        <div className="container">
          <div className="split">
            <div className="media-stack" data-reveal>
              <div className="media-stack__main"><Picture id="1522202176988-66273c2fd55f" w={900} h={1125} alt="A travel consultant planning a trip with a couple" label="Consultants" /></div>
              <div className="media-stack__float"><Picture id="1493976040374-85c8e12f0c0e" w={600} h={600} alt="Kyoto street in the evening" label="Kyoto" /></div>
              <div className="media-stack__tag"><Icon name="shield" /><div><strong>Stands behind your trip</strong>Consultant-led, start to finish</div></div>
            </div>
            <div data-reveal>
              <p className="eyebrow">Why travel with Dreamspree</p>
              <h2 className="display" id="why-title">More than a booking. We stand behind <span className="em">your whole trip.</span></h2>
              <p className="lede" style={{ margin: '.75rem 0 1.5rem' }}>Dreamspree began in 2014 as a small team booking trips for friends and family. Today we plan domestic and international journeys for individuals, families and corporate groups, with the same rule: one consultant who knows everything about your trip.</p>
              <div className="stack" data-stagger>{WHY.map(([i, t, p]) => <Feature key={t} icon={i} title={t} text={p} />)}</div>
              <div className="cluster" style={{ marginTop: '2rem' }}>
                <Link className="btn btn--primary" href="/about">Our travel assurance</Link>
                <ConsultButton className="btn btn--ghost">Talk to a consultant</ConsultButton>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--dark" id="visa" aria-labelledby="visa-title">
        <div className="container">
          <div className="cta-band__grid">
            <div data-reveal>
              <p className="eyebrow">Visa Readiness Checker</p>
              <h2 className="display" id="visa-title">First time applying for a visa? <span className="em">Start here.</span></h2>
              <p className="lede" style={{ color: 'rgba(255,255,255,.8)', margin: '.75rem 0 1.5rem' }}>Answer a few questions about your trip and get a personalised, illustrative checklist for Japan, South Korea or Schengen Europe. Tick items off as you prepare, then hand the rest to a consultant.</p>
              <div className="cluster"><Link className="btn btn--lime btn--lg" href="/visa">Check my visa readiness <Arrow /></Link><span className="small" style={{ color: 'rgba(255,255,255,.65)' }}>No passport numbers or documents requested.</span></div>
            </div>
            <div className="visa-preview" data-stagger>
              <div className="visa-preview__card"><div className="num">01</div><h3>Pick a destination</h3><p>Japan, South Korea or a Schengen country in the demo.</p></div>
              <div className="visa-preview__card"><div className="num">02</div><h3>Describe your trip</h3><p>Purpose, dates, employment and who is traveling.</p></div>
              <div className="visa-preview__card"><div className="num">03</div><h3>Get your checklist</h3><p>Documents by category, with progress and items to review with us.</p></div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--sand" id="custom-trip" aria-labelledby="custom-title">
        <div className="container custom-band">
          <div data-reveal>
            <p className="eyebrow">Custom trips</p>
            <h2 className="display" id="custom-title">No package fits? <span className="em">Build your own trip.</span></h2>
            <p className="lede">Tell us where and when, then tick what you want included. A consultant designs the itinerary around it and sends one quotation.</p>
            <ul className="custom-band__points">
              <li><Check />Any destination, including places we do not have packages for</li>
              <li><Check />Exact dates, a month, or just the number of nights</li>
              <li><Check />Lands in your Travel Cart next to any package, visa or flight</li>
            </ul>
          </div>
          <CustomTripCard />
        </div>
      </section>

      <section className="section" id="services" aria-labelledby="services-title">
        <div className="container">
          <div className="section-head" data-reveal>
            <div><p className="eyebrow">Our services</p><h2 className="display" id="services-title">Everything a trip needs, <span className="em">one consultant</span></h2><p className="lede">Add any service to your Travel Cart and send it all as one quotation request. A consultant prices and confirms every item.</p></div>
          </div>
          <div className="grid grid--4" data-stagger>{services.map(s => <ServiceCard key={s.id} s={s} />)}</div>
        </div>
      </section>

      <section className="section section--sand" id="how" aria-labelledby="how-title">
        <div className="container">
          <div className="section-head" data-reveal style={{ justifyContent: 'center', textAlign: 'center' }}><div><p className="eyebrow" style={{ justifyContent: 'center' }}>How it works</p><h2 className="display" id="how-title">Four steps from <span className="em">daydream to departure</span></h2></div></div>
          <div className="steps" data-stagger>
            {STEPS.map(([i, t, p]) => <div className="step" key={t}><div className="step__num"><Icon name={i} /></div><div><h3>{t}</h3><p>{p}</p></div></div>)}
          </div>
        </div>
      </section>

      <section className="section" id="stories" aria-labelledby="stories-title">
        <div className="container">
          <div className="section-head" data-reveal>
            <div><p className="eyebrow">Travel inspiration &amp; updates</p><h2 className="display" id="stories-title">Guides, tips and <span className="em">visa updates</span></h2><p className="lede">Short reads from the consultant desk. Open any card to read the full piece.</p></div>
          </div>
          <div className="grid grid--3" data-stagger>{stories.map(s => <StoryCard key={s.id} s={s} />)}</div>
        </div>
      </section>

      <section className="section section--tight" aria-labelledby="cta-title">
        <div className="container">
          <div className="cta-band" data-reveal>
            {/* eslint-disable-next-line @next/next/no-img-element -- decorative background */}
            <img src={img('1500835556837-99ac94a94552', 1600, 800, 60)} alt="" loading="lazy" decoding="async" aria-hidden="true" />
            <div className="cta-band__grid">
              <div>
                <p className="eyebrow">Talk to a travel consultant</p>
                <h2 className="display" id="cta-title">Tell us the trip. We will tell you <span className="em">exactly what it takes.</span></h2>
                <p className="lede" style={{ margin: '.75rem 0 1.5rem' }}>Dates, budget, who is traveling. A consultant replies with options, visa steps and a clear quotation.</p>
                <div className="cluster">
                  <ConsultButton className="btn btn--lime btn--lg">Start a conversation</ConsultButton>
                  <a className="btn btn--ghost-light btn--lg" href={`tel:${phone.replace(/\s/g, '')}`} rel="nofollow">Call {phone}</a>
                </div>
              </div>
              <div className="consultant-card">
                <h3>What you get back</h3>
                <ul>
                  <li><Check />A named consultant who owns your trip end to end</li>
                  <li><Check />A written quotation with inclusions and exclusions</li>
                  <li><Check />A visa checklist and appointment plan where needed</li>
                  <li><Check />Replies on Viber, WhatsApp, Messenger or email</li>
                </ul>
                <p className="small" style={{ color: 'rgba(255,255,255,.6)', margin: 0 }}>Office hours Monday to Friday, 9 AM – 7 PM. Response-time commitments are a proposed service standard.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
