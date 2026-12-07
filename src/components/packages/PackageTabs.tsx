'use client';
import Link from 'next/link';
import { AccordionItem, useAccordion } from '@/components/ui/Accordion';
import { Icon } from '@/components/ui/Icon';
import { useTabs } from '@/hooks/useTabs';
import type { Destination, TravelPackage } from '@/types';

const TABS = [['overview', 'Overview'], ['itinerary', 'Itinerary'], ['inclusions', 'Inclusions'], ['prepare', 'Prepare'], ['policy', 'Policy & FAQs']] as const;
const IDS = TABS.map(t => t[0]);

/** Overview, itinerary, inclusions, preparation and policy tabs of a package. */
export function PackageTabs({ p, dest }: { p: TravelPackage; dest: Destination }) {
  const { tabProps, panelProps } = useTabs(IDS);
  const days = useAccordion(p.itinerary.length, [0]);
  const faqs = useAccordion(p.faqs.length, [], true);
  const needsVisa = p.type === 'international' && dest.visa === 'required';

  return (
    <>
      <div className="tabs" role="tablist" aria-label="Package information">
        {TABS.map(([id, label], i) => <button key={id} type="button" className="tab" {...tabProps(i)}>{label}</button>)}
      </div>

      <section className="tab-panel prose" {...panelProps(0)}>
        <h2>Overview</h2>
        <p className="lede" style={{ color: 'var(--color-text-secondary)' }}>{p.summary}</p>
        <h3>Destination highlights</h3>
        <ul className="highlights">{p.highlights.map(h => <li key={h}><Icon name="sparkles" />{h}</li>)}</ul>
        <h3>About {p.destination}</h3>
        <p>{dest.blurb} Best time to go: {dest.bestTime}.</p>
        <h3>Accommodation</h3>
        <div className="info-card"><h3><Icon name="bed" />Where you stay</h3><p className="small" style={{ margin: 0 }}>{p.accommodation}</p></div>
      </section>

      <section className="tab-panel prose" {...panelProps(1)}>
        <div className="section-head" style={{ marginBottom: '1.25rem', alignItems: 'center' }}>
          <h2 style={{ margin: 0 }}>Day by day</h2>
          <button type="button" className="btn btn--link btn--sm" onClick={() => days.setAll(!days.allOpen)}>{days.allOpen ? 'Collapse all' : 'Expand all'}</button>
        </div>
        <div className="accordion">
          {p.itinerary.map((d, i) => (
            <AccordionItem key={d.day} id={`day-${d.day}`} open={days.open[i]} onToggle={() => days.toggle(i)}
              head={<><span className="acc-btn__day">Day<br />{d.day}</span><span className="acc-btn__title">{d.title}<small>{(d.items || [])[0] || ''}</small></span></>}>
              <p>{d.desc}</p>
              {d.items ? <ul>{d.items.map(x => <li key={x}>{x}</li>)}</ul> : null}
            </AccordionItem>
          ))}
        </div>
        <p className="small muted" style={{ marginTop: '1rem' }}>Sample itinerary. Sequence may change with flight times, weather and local conditions.</p>
      </section>

      <section className="tab-panel prose" {...panelProps(2)}>
        <h2>What is included</h2>
        <div className="incl-grid">
          <div className="info-card"><h3><Icon name="check" />Inclusions</h3><ul className="ticks">{p.inclusions.map(i => <li key={i}>{i}</li>)}</ul></div>
          <div className="info-card"><h3><Icon name="x" />Not included</h3><ul className="ticks ticks--x">{p.exclusions.map(i => <li key={i}>{i}</li>)}</ul></div>
        </div>
      </section>

      <section className="tab-panel prose" {...panelProps(3)}>
        <h2>Travel preparation</h2>
        {needsVisa ? (
          <div className="notice" style={{ marginBottom: '1.25rem' }}><Icon name="passport" /><div><strong>Visa required for Philippine passport holders.</strong> {p.visaNote} <Link href={`/visa?dest=${p.destinationId === 'south-korea' ? 'korea' : p.destinationId}`}>Run the Visa Readiness Checker</Link> for an illustrative document list.</div></div>
        ) : (
          <div className="notice" style={{ marginBottom: '1.25rem' }}><Icon name="info" /><div>{p.visaNote}</div></div>
        )}
        <ul className="ticks">{p.preparation.map(i => <li key={i}>{i}</li>)}</ul>
        <h3>Packing and on-trip support</h3>
        <p>Your consultant sends a destination-specific packing list and a day-by-day plan with local contacts before departure. During the trip, the same consultant stays reachable on your preferred messaging app.</p>
      </section>

      <section className="tab-panel prose" {...panelProps(4)}>
        <h2>Cancellation policy</h2>
        <div className="notice notice--warn" style={{ marginBottom: '1.5rem' }}><Icon name="alert" /><div>{p.cancellation}</div></div>
        <h3>Frequently asked questions</h3>
        <div className="accordion">
          {p.faqs.map((f, i) => (
            <AccordionItem key={f.q} id={`faq-${i}`} className="acc-item--faq" heading="h4" open={faqs.open[i]} onToggle={() => faqs.toggle(i)}
              head={<span className="acc-btn__title">{f.q}</span>}>
              {f.a}
            </AccordionItem>
          ))}
        </div>
      </section>
    </>
  );
}
