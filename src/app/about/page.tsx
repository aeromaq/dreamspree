import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { PageHead } from '@/components/layout/PageHead';
import { ConsultButton } from '@/components/ui/ConsultButton';
import { Picture } from '@/components/ui/Picture';
import { company } from '@/data/company';

export const metadata: Metadata = {
  title: 'About Dreamspree & Travel Assurance',
  description: 'Dreamspree Travel & Tours since 2014: consultant-led travel planning, curated packages, visa assistance and the proposed Dreamspree Verified partner standard.',
};

type SvgProps = { children: ReactNode; w?: number };
const Svg = ({ children, w = 1.9 }: SvgProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
const Tick = () => <Svg w={2.2}><path d="M20 6 9 17l-5-5" /></Svg>;

const VALUES: { icon: ReactNode; title: string; text: ReactNode }[] = [
  { icon: <path d="m12 3 1.9 5.6L19.5 10.5l-5.6 1.9L12 18l-1.9-5.6L4.5 10.5l5.6-1.9z" />, title: 'Curated travel experiences', text: 'A focused set of destinations we know well: Japan, South Korea, Taiwan, Hong Kong, Vietnam and the best of the Philippines. Each itinerary is one we would send our own families on.' },
  { icon: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" /></>, title: 'Transparent trip information', text: 'Starting prices, inclusions, exclusions, sample departures and a plain-language cancellation summary on every package, before you enquire.' },
  { icon: <><path d="M3 11h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H3zM21 11h-3a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h3z" /><path d="M3 11v-1a9 9 0 0 1 18 0v1M21 16v2a3 3 0 0 1-3 3h-5" /></>, title: 'Consultant-led approach', text: 'Real people on Viber, WhatsApp, Messenger, email and phone. The consultant who quotes your trip is the one who answers during it.' },
  { icon: <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="2" /><path d="M15 8h3M15 12h3M7 16h10" /></>, title: 'Visa assistance throughout', text: <>Checklist, document review, itinerary preparation and appointment planning for Japan, Korea, Schengen and more. <Link href="/visa">Try the readiness checker</Link>.</> },
  { icon: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" /></>, title: 'Groups and corporate travel', text: 'Dedicated coordination for families, barkadas, company outings and incentive trips, with structured enquiries and consolidated quotations.' },
  { icon: <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 11l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 2.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />, title: 'Every service a trip needs', text: 'Flights, hotels, private transportation, cruises, travel insurance and passport guidance, arranged by the same consultant so nothing falls between suppliers.' },
];

/* Proposed standard only: no accreditation numbers, inspection records or completed verification claims. */
const VERIFY_STEPS: [string, string][] = [
  ['Business permits checked', 'Local business registration and permits confirmed as current before a partner is onboarded.'],
  ['Relevant accreditation reviewed', 'Department of Tourism accreditation and other relevant certifications reviewed where they apply to the service.'],
  ['Vehicle documentation', 'For transport partners, vehicle registration and insurance documents checked and kept on file.'],
  ['Driver and guide screening', 'Background checks and licence verification for drivers and guides who will be with our travelers.'],
  ['Test booking before listing', 'A Dreamspree team member books and experiences the service anonymously before it appears in a package.'],
  ['Periodic re-audits', 'Listings would show the month of the most recent re-audit, and partners are reviewed on a regular cycle.'],
];

const PROMISES = [
  'Inclusions and exclusions in writing before any payment',
  'A named consultant reachable throughout the trip',
  'Supplier cancellation terms explained in plain language',
  'Visa guidance before you commit to non-refundable costs',
];

const FIRST_MESSAGE = [
  'Destination, or two or three you are deciding between',
  'Rough dates and how flexible they are',
  "Who is traveling, including children's ages",
  'Budget range per person, if you have one',
  'Whether anyone needs a visa or has applied before',
];

const tel = (p: string) => `tel:${p.replace(/\s/g, '')}`;

export default function AboutPage() {
  const [street, city] = company.address.split(', Pasay');
  return (
    <>
      <PageHead
        className="page-head--image"
        media={<Picture id="1530521954074-e64f6810b32d" alt="" w={1800} h={600} q={65} eager noFade />}
        crumbs={[{ label: 'Home', href: '/' }, { label: 'About Dreamspree' }]}
        title={<>We stand behind <span className="em">your whole trip.</span></>}
        lede="Dreamspree Travel & Tours has planned journeys for Filipino travelers since 2014. Here is how we work, and the assurance standard we are building."
        actions={<><ConsultButton className="btn btn--lime">Talk to a consultant</ConsultButton><a className="btn btn--ghost-light" href="#assurance">Travel assurance</a></>}
      />

      {/* Story */}
      <section className="section" aria-labelledby="story-title">
        <div className="container">
          <div className="split">
            <div data-reveal>
              <p className="eyebrow">About us</p>
              <h2 className="display" id="story-title">Dreamspree Travel &amp; Tours: <span className="em">since 2014.</span></h2>
              <div className="flow about-story" style={{ marginTop: '1.25rem' }}>
                <p className="lede">Dreamspree Travel &amp; Tours delivers a complete range of travel products and services, with a diverse selection of high-quality options for travelers across the globe. Our journey began in 2014 with a small group, and today we look after larger groups traveling to destinations at home and abroad.</p>
                <p>We keep improving our products by staying up to date with the latest travel trends. Our commitment is to offer affordable, high-quality, faster, hassle-free and efficient service.</p>
                <p>We specialise in designing budget-friendly yet exciting and enjoyable packages, from land tours to domestic and international trips, that meet the needs of even the most discerning traveler.</p>
                <p>Our most valuable asset is our team: experienced, trained travel consultants who bring a high degree of expertise and personal passion to your travels.</p>
                <p>Our primary goal is to deliver safe, efficient and reliable travel experiences that you will remember for the rest of your life. We aim to consistently deliver the best in customer satisfaction, within a workplace culture that fosters excellent customer service.</p>
              </div>
              <div className="cluster" style={{ marginTop: '1.5rem' }}>
                <ConsultButton>Meet a consultant</ConsultButton>
                <Link className="btn btn--ghost" href="/explore">See our packages</Link>
              </div>
            </div>
            <div className="media-stack" data-reveal>
              <div className="media-stack__main"><Picture id="1521737604893-d14cc237f11d" w={900} h={1125} alt="Travel consultants working together around a table" label="Team" /></div>
              <div className="media-stack__float"><Picture id="1507525428034-b723cf961d3e" w={600} h={600} alt="Tropical beach at sunset" label="Beach" /></div>
              <div className="media-stack__tag">
                <Svg w={2}><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5M12 7v5l3 2" /></Svg>
                <div><strong>Since 2014</strong>Pasay City, Metro Manila</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & vision: the company's official statements, verbatim */}
      <section className="section section--dark" id="mission-vision" aria-labelledby="mv-title">
        <div className="container">
          <div className="section-head" data-reveal><div><p className="eyebrow">Mission &amp; vision</p><h2 className="display" id="mv-title">What drives <span className="em">Dreamspree</span></h2></div></div>
          <div className="mv-grid" data-stagger>
            <article className="mv-card" aria-labelledby="mission-title">
              <div className="mv-card__icon"><Svg w={1.8}><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.5" /><path d="M21 3l-6.5 6.5M21 3h-4M21 3v4" /></Svg></div>
              <p className="mv-card__label" id="mission-title">Mission</p>
              <h3 className="mv-card__tagline">Create unforgettable travel experience.</h3>
              <p>Our mission is to create unforgettable journeys that enrich lives and foster a deeper understanding of the world. We strive to be the go-to destination for personalized adventures, providing seamless and immersive experiences. We are committed to exceeding expectations, ensuring that every client&apos;s journey is a transformative exploration of cultures, landscapes, and cherished memories.</p>
            </article>
            <article className="mv-card" aria-labelledby="vision-title">
              <div className="mv-card__icon"><Svg w={1.8}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></Svg></div>
              <p className="mv-card__label" id="vision-title">Vision</p>
              <h3 className="mv-card__tagline">Connect the world through Travel</h3>
              <p>Our vision is to inspire a passionate global community of travelers, connecting people to the beauty and diversity of the world. We aim to be a leading force in the travel industry, known for our innovation, ethical practices, and dedication to sustainable tourism. We envision a future where travel is a catalyst for positive change, fostering cultural appreciation, environmental stewardship, and building lasting connections between people across borders.</p>
            </article>
          </div>
        </div>
      </section>

      {/* How we work */}
      <section className="section section--sand" aria-labelledby="values-title">
        <div className="container">
          <div className="section-head" data-reveal><div><p className="eyebrow">How we work</p><h2 className="display" id="values-title">Curated, transparent, <span className="em">human</span></h2></div></div>
          <div className="values" data-stagger>
            {VALUES.map(v => (
              <div className="value" key={v.title}>
                <div className="feature__icon"><Svg>{v.icon}</Svg></div>
                <h3>{v.title}</h3>
                <p>{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Travel assurance (proposed standard) */}
      <section className="section" id="assurance" aria-labelledby="assurance-title">
        <div className="container">
          <div className="section-head" data-reveal>
            <div>
              <p className="eyebrow">Travel assurance</p>
              <h2 className="display" id="assurance-title">How Dreamspree verifies <span className="em">travel partners</span></h2>
              <p className="lede">Every partner should be checked before you ever meet them. We are proposing a written standard for doing that, and showing you the result on every listing.</p>
            </div>
            <div className="section-head__actions"><span className="badge badge--demo">Proposed standard</span></div>
          </div>
          <div className="verify-steps" data-stagger>
            {VERIFY_STEPS.map(([t, p]) => <div className="verify-step" key={t}><h3>{t}</h3><p>{p}</p></div>)}
          </div>
          <div className="notice notice--warn" style={{ marginTop: '1.5rem' }} data-reveal>
            <Svg w={2}><path d="m21.7 18-8-14a2 2 0 0 0-3.4 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3z" /><path d="M12 9v4M12 17h.01" /></Svg>
            <div><strong>Dreamspree Verified is a proposed programme.</strong> This page describes the intended standard. No accreditation numbers, partner inspection records or completed verification claims are shown in this prototype; badges would appear on listings only once the programme is operating and records exist.</div>
          </div>
        </div>
      </section>

      {/* The Dreamspree Promise (concept) */}
      <section className="section section--dark" aria-labelledby="promise-title">
        <div className="container">
          <div className="cta-band__grid">
            <div data-reveal>
              <p className="eyebrow">The Dreamspree Promise · concept</p>
              <h2 className="display" id="promise-title">Vetted, inspected, and backed by <span className="em">people who answer.</span></h2>
              <p className="lede" style={{ color: 'rgba(255,255,255,.8)', margin: '1rem 0 1.5rem' }}>The idea behind the Promise is simple: if a Dreamspree-arranged service fails to show, your consultant works to rebook it or make it right, rather than leaving you to a dispute form. The exact terms, timelines and any compensation are being defined and are not yet offered.</p>
              <p className="small" style={{ color: 'rgba(255,255,255,.6)' }}>Concept only. Not a legally binding guarantee, refund deadline or compensation commitment. Final policy details will be published once approved.</p>
            </div>
            <div className="consultant-card" data-reveal>
              <h3>What travelers can rely on today</h3>
              <ul>{PROMISES.map(t => <li key={t}><Tick />{t}</li>)}</ul>
            </div>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section className="section" id="contact" aria-labelledby="contact-title">
        <div className="container">
          <div className="split">
            <div data-reveal>
              <p className="eyebrow">Contact</p>
              <h2 className="display" id="contact-title">Talk to a <span className="em">travel consultant</span></h2>
              <p className="lede" style={{ margin: '1rem 0 1.5rem' }}>Office hours are Monday to Friday, 9 AM to 7 PM. Send an enquiry any time and a consultant replies on your preferred channel.</p>
              <ul className="contact-list">
                <li><Svg w={2}><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z" /><circle cx="12" cy="10" r="3" /></Svg><span>{street},<br />Pasay{city}</span></li>
                <li><Svg w={2}><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.9 2.1z" /></Svg>
                  <span>{company.phones.map((p, i) => <span key={p}>{i ? ' · ' : ''}<a href={tel(p)}>{p}</a></span>)}</span></li>
                <li><Svg w={2}><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-10 7L2 7" /></Svg><span><a href={`mailto:${company.email}`}>{company.email}</a></span></li>
                <li><Svg w={2}><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></Svg><span>{company.hours}</span></li>
              </ul>
              <div className="cluster" style={{ marginTop: '1.5rem' }}>
                <ConsultButton className="btn btn--primary btn--lg">Send an enquiry</ConsultButton>
                <a className="btn btn--ghost btn--lg" href={company.facebook} rel="noopener noreferrer" target="_blank">Message us on Facebook</a>
              </div>
            </div>
            <div className="info-card" data-reveal style={{ padding: '2rem' }}>
              <h3 style={{ fontSize: 'var(--fs-lg)', marginBottom: '1rem' }}>What to include in your first message</h3>
              <ul className="ticks" style={{ gap: '.75rem' }}>{FIRST_MESSAGE.map(t => <li key={t}>{t}</li>)}</ul>
              <hr className="divider" />
              <p className="small muted">Prototype note: the enquiry form on this site simulates submission and does not transmit or store any personal information.</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
