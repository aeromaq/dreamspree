import type { Metadata } from 'next';
import { PageHead } from '@/components/layout/PageHead';
import { ConsultButton } from '@/components/ui/ConsultButton';
import { VisaChecker } from '@/components/visa/VisaChecker';

export const metadata: Metadata = {
  title: 'Visa Readiness Checker',
  description: 'A guided three-step checker that builds an illustrative visa document checklist for Japan, South Korea or Schengen Europe, with consultant support.',
};

const OTHER_COUNTRIES = ['Schengen states (16 countries)', 'United Arab Emirates (Dubai)', 'United States', 'China', 'Australia', 'Canada', 'Ireland', 'New Zealand', 'United Kingdom'];

const svg = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.9, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const;

export default function VisaPage() {
  return (
    <>
      <PageHead
        className="page-head--dark"
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Visa Assistance' }]}
        title={<>Visa Readiness <span className="em">Checker</span></>}
        lede="Three short steps to an illustrative document checklist you can tick off, then hand to a consultant who books the appointment and reviews everything with you."
        actions={<><span className="badge">No passport numbers requested</span><span className="badge">No document uploads</span><span className="badge">Saved on this device only</span></>}
      />

      <VisaChecker />

      <section className="section section--sand" aria-labelledby="visa-why-title">
        <div className="container">
          <div className="section-head" data-reveal>
            <div>
              <p className="eyebrow">Why visas come first</p>
              <h2 className="display" id="visa-why-title">Win the visa, and the rest of the trip <span className="em">follows</span></h2>
              <p className="lede">For Japan, Korea and Europe, the visa decides whether the trip happens. We start there, so your flights, hotel and tours are planned around a realistic approval timeline.</p>
            </div>
          </div>
          <div className="grid grid--3" data-stagger>
            <div className="value">
              <div className="feature__icon"><svg {...svg}><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="2" /><path d="M15 8h3M15 12h3M7 16h10" /></svg></div>
              <h3>Checklist and document review</h3>
              <p>A consultant checks every document against the current requirements before you lodge, so nothing bounces.</p>
            </div>
            <div className="value">
              <div className="feature__icon"><svg {...svg}><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></svg></div>
              <h3>Appointment planning</h3>
              <p>Slots can be weeks away. We map your application date backwards from your trip and prepare the itinerary and reservations the embassy expects.</p>
            </div>
            <div className="value">
              <div className="feature__icon"><svg {...svg}><path d="M3 11h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H3zM21 11h-3a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h3z" /><path d="M3 11v-1a9 9 0 0 1 18 0v1M21 16v2a3 3 0 0 1-3 3h-5" /></svg></div>
              <h3>One consultant through the journey</h3>
              <p>The person who handled your visa also handles your package, flights and in-trip questions. No handovers.</p>
            </div>
          </div>
          <div className="more-dest" style={{ marginTop: '2rem' }} data-reveal>
            <div className="more-dest__group">
              <h3>We also assist with visas for</h3>
              <div className="cluster" style={{ gap: 6 }}>
                {OTHER_COUNTRIES.map(c => (
                  <ConsultButton key={c} className="chip" pre={{
                    service: 'visa', destination: 'Other', title: `Visa assistance: ${c}`,
                    message: `I need help preparing a visa application for ${c}.`,
                  }}>{c}</ConsultButton>
                ))}
              </div>
              <p className="small muted" style={{ margin: '.5rem 0 0' }}>The checker above covers Japan, South Korea and Schengen as a demo. Choose any country here to ask a consultant.</p>
            </div>
          </div>
          <div className="notice" style={{ marginTop: '2rem' }} data-reveal>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M12 16v-4M12 8h.01" /></svg>
            <div><strong>About passport services.</strong> Dreamspree offers guidance on passport requirements and appointment preparation. Passport applications are lodged by the traveler directly with the Department of Foreign Affairs.</div>
          </div>
        </div>
      </section>
    </>
  );
}
