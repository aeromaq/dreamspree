/* A visa type or passport service: what it costs, how long it takes, the documents,
   the steps, and the way in to the online application. All of it is edited in the CMS. */
import Link from 'next/link';
import { PageHead } from '@/components/layout/PageHead';
import { Icon } from '@/components/ui/Icon';
import { NoticeBox } from '@/components/ui/NoticeBox';
import { fmtPHP } from '@/lib/format';
import type { ServiceDetail } from '@/types';
import { Requirements } from './Requirements';
import { ServiceActions } from './ServiceActions';

export function Glance({ s }: { s: ServiceDetail }) {
  const rows: [string, string, string][] = [
    ['tag', 'Dreamspree service fee', s.fee ? `${fmtPHP(s.fee)} per applicant` : 'Quoted on request'],
    ['bank', s.kind === 'passport' ? 'DFA fee' : 'Embassy or visa fee', s.governmentFee || 'Confirmed by your consultant'],
    ['clock', 'Processing time', s.processing || 'Confirmed by your consultant'],
    ['calendar', s.kind === 'passport' ? 'Validity' : 'Validity and stay', s.validity || 'Set by the embassy on approval'],
  ];
  return (
    <dl className="glance">
      {rows.map(([icon, label, value]) => (
        <div key={label} className="glance__item">
          <dt><Icon name={icon as 'tag'} /> {label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ServiceView({ s, crumbs, cartId, lodging }: {
  s: ServiceDetail; crumbs: { label: string; href?: string }[]; cartId: string; lodging?: string;
}) {
  const applyHref = s.online ? `${s.path}/apply` : null;
  const required = s.requirements.flatMap(c => c.items).filter(i => i.upload === 'required' && i.showWhen === 'always').length;
  const sections = s.form?.sections.length || 0;
  const country = s.country?.title || '';
  return (
    <>
      <PageHead
        crumbs={crumbs}
        title={s.name}
        lede={s.summary}
        actions={<ServiceActions name={s.name} kind={s.kind} cartId={cartId} country={country} applyHref={applyHref} />}
      />
      <section className="section section--tight">
        <div className="container">
          <Glance s={s} />
        </div>
      </section>
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container service-layout">
          <div className="service-main flow">
            <div>
              <h2 className="h-section" id="documents">Documents you need</h2>
              <p className="muted">Prepare the originals and one photocopy of each. Requirements can change: your consultant confirms the current list before anything is lodged.</p>
            </div>
            {s.requirements.length
              ? <Requirements id={cartId} categories={s.requirements} kind={s.kind} />
              : <p className="muted">Your consultant sends the document list for your situation.</p>}

            {s.steps.length ? (
              <div>
                <h2 className="h-section" id="how-to-apply">How it works</h2>
                <div className="steps steps--service">
                  {s.steps.map(st => <div className="step" key={st.title}><div><h3>{st.title}</h3>{st.text ? <p>{st.text}</p> : null}</div></div>)}
                </div>
              </div>
            ) : null}

            {s.notes.length ? (
              <div>
                <h2 className="h-section">Good to know</h2>
                <ul className="note-list">{s.notes.map(n => <li key={n}><Icon name="info" /><span>{n.replace(/^\*+\s*/, '')}</span></li>)}</ul>
              </div>
            ) : null}

            {s.faqs.length ? (
              <div>
                <h2 className="h-section">Questions</h2>
                <div className="faq-list">
                  {s.faqs.map(f => <details key={f.question} className="faq"><summary>{f.question}</summary><p>{f.answer}</p></details>)}
                </div>
              </div>
            ) : null}
          </div>

          <aside className="service-aside">
            <div className="apply-card">
              <p className="eyebrow">{s.online ? 'Apply online' : 'Get help applying'}</p>
              <h2>{s.online ? 'Start your application' : 'Talk to a consultant'}</h2>
              {s.online ? (
                <ul className="apply-card__list">
                  <li><Icon name="edit" /><span>{sections > 1 ? `${sections} short sections, about 15 minutes` : 'A few questions about you and your trip'}</span></li>
                  <li><Icon name="file" /><span>{required ? `Phone photos or scans of your documents: ${required} required, the rest if you have them` : 'Phone photos or scans of the documents you have'}</span></li>
                  <li><Icon name="shield" /><span>Your answers and documents are encrypted and seen only by our visa team</span></li>
                  <li><Icon name="userCheck" /><span>A consultant checks everything before anything is lodged</span></li>
                </ul>
              ) : (
                <p className="small">A consultant tells you what to prepare for your situation and helps you book the appointment.</p>
              )}
              <ServiceActions name={s.name} kind={s.kind} cartId={cartId} country={country} applyHref={applyHref} light />
            </div>
            {lodging ? <div className="info-card"><h3>Where applications go</h3><p className="small">{lodging}</p></div> : null}
            {s.country?.destinationId ? (
              <Link className="info-card info-card--link" href={`/explore?dest=${s.country.destinationId}`}>
                <h3>Travel packages to {s.country.title}</h3>
                <p className="small">See our trips, with the visa help included in the planning. <Icon name="arrowRight" /></p>
              </Link>
            ) : null}
          </aside>
        </div>
      </section>
      <section className="section section--tight">
        <div className="container">
          <NoticeBox tone="info" title="General guidance." text={s.kind === 'passport'
            ? 'Passports are issued by the Department of Foreign Affairs. Dreamspree helps you prepare and cannot guarantee appointment dates or release times.'
            : 'The embassy decides on every visa application. Dreamspree checks your documents and prepares your application, and cannot guarantee approval or processing times.'} />
        </div>
      </section>
    </>
  );
}
