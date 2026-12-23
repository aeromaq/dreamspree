/* The Visa page (/visa): find a destination, start with the popular ones, browse every
   country, then passport services and "Already applied?". The heading, its photo, the
   popular destinations and the sections at the end are edited in the CMS (Pages → Visa);
   each country's photo is set on its own page. */
import Link from 'next/link';
import { ActionButton } from '@/components/blocks/ActionButton';
import { Blocks } from '@/components/blocks/Blocks';
import { Picture } from '@/components/ui/Picture';
import type { CmsPage, PageHeader } from '@/lib/cms/blocks';
import type { SiteContent } from '@/lib/content';
import { fmtPHP } from '@/lib/format';
import { feeText } from '@/lib/visa';
import { visaCountries, visaTypesText } from '@/lib/visa-search';
import type { PopularCountry } from '@/types';
import { DestinationSearch } from './DestinationSearch';
import { VisaDirectory } from './VisaDirectory';

const HOW = [
  { title: 'Choose your visa', text: 'See the documents, fees and processing time for your destination.' },
  { title: 'Apply online', text: 'Answer the application questions and upload scans of your documents.' },
  { title: 'We check everything', text: 'A consultant reviews your application and tells you what is missing.' },
  { title: 'Lodge and travel', text: 'We guide you through lodging and keep you posted until it is released.' },
];

function Hero({ header, crumb }: { header: PageHeader | null; crumb: string }) {
  const title = header?.title || 'Visa and passport services';
  return (
    <section className="visa-hero" aria-labelledby="page-title">
      <div className={`container visa-hero__grid${header?.image ? '' : ' visa-hero__grid--text'}`}>
        <div className="visa-hero__text">
          <ol className="breadcrumbs" aria-label="Breadcrumb">
            <li><Link href="/">Home</Link></li>
            <li aria-current="page">{crumb}</li>
          </ol>
          <h1 className="display visa-hero__title" id="page-title">
            {title}{header?.accent ? <> <span className="em">{header.accent}</span></> : null}
          </h1>
          {header?.lede ? <p className="lede visa-hero__lede">{header.lede}</p> : null}
          <DestinationSearch />
          {header?.badges.length ? <ul className="visa-hero__notes">{header.badges.map(b => <li key={b}>{b}</li>)}</ul> : null}
          {header?.actions.length ? (
            <div className="visa-hero__actions">{header.actions.map((a, i) => <ActionButton key={`${a.label}-${i}`} a={a} />)}</div>
          ) : null}
          <p className="visa-hero__applied">Already applied? <Link href="/my-application">View or change your application</Link></p>
        </div>
        {header?.image ? (
          <div className="visa-hero__media">
            <Picture id={header.image} alt="" w={720} h={860} q={70} eager noFade fetchPriority="high" />
          </div>
        ) : null}
      </div>
    </section>
  );
}

/* Tile sizes for 1 to 8 destinations: each set fills a 4-column grid (and the 2-column
   one on smaller screens) without gaps. The first destination gets the biggest photo. */
type Size = 'hero' | 'xl' | 'tall' | 'wide' | 'full' | 'sm';
const LAYOUTS: Size[][] = [
  [],
  ['hero'],
  ['xl', 'xl'],
  ['xl', 'tall', 'tall'],
  ['xl', 'tall', 'sm', 'sm'],
  ['xl', 'tall', 'sm', 'sm', 'full'],
  ['xl', 'tall', 'sm', 'sm', 'wide', 'wide'],
  ['xl', 'tall', 'sm', 'sm', 'sm', 'sm', 'wide'],
  ['xl', 'tall', 'sm', 'sm', 'sm', 'sm', 'sm', 'sm'],
];
const PHOTO: Record<Size, [number, number]> = {
  hero: [1400, 700], xl: [900, 760], tall: [560, 760], wide: [900, 420], full: [1400, 420], sm: [560, 420],
};

function feeLine(c: PopularCountry) {
  const fees = c.services.map(s => s.fee).filter((f): f is number => !!f);
  if (!fees.length) return '';
  const low = Math.min(...fees);
  return low === Math.max(...fees) ? feeText(low) : `From ${fmtPHP(low)} service fee`;
}

function Popular({ popular, total }: { popular: PopularCountry[]; total: number }) {
  const shown = popular.slice(0, LAYOUTS.length - 1);
  if (!shown.length) return null;
  const sizes = LAYOUTS[shown.length];
  return (
    <section className="section visa-popular" aria-labelledby="visa-popular-title">
      <div className="container">
        <div className="visa-popular__head">
          <h2 className="display" id="visa-popular-title">Popular destinations</h2>
          {total > shown.length ? <a className="visa-popular__all" href="#all-destinations">See all {total} destinations</a> : null}
        </div>
        <ul className="bento">
          {shown.map((c, i) => {
            const size = sizes[i];
            const [w, h] = PHOTO[size];
            const big = size === 'hero' || size === 'xl';
            const fee = feeLine(c);
            const processing = big ? c.services[0]?.processing.split(/[;.]/)[0].trim() : '';
            return (
              <li key={c.slug} className={`bento__item bento__item--${size}`}>
                <Link className={`bento__tile${c.photo ? '' : ' bento__tile--plain'}`} href={c.path}>
                  {c.photo ? <Picture id={c.photo} alt="" w={w} h={h} q={70} className="bento__img" /> : null}
                  <span className="bento__text">
                    <span className="bento__region">{c.regionLabel}</span>
                    <h3 className="bento__name">{c.title}</h3>
                    <span className="bento__meta">
                      {visaTypesText(c.services.map(s => s.title))}
                      {fee ? <><span aria-hidden="true"> · </span><span className="sr-only">, </span>{fee}</> : null}
                    </span>
                    {processing ? <span className="bento__meta bento__processing">{processing}</span> : null}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

function HowItWorks() {
  return (
    <section className="section visa-how" aria-labelledby="visa-how-title">
      <div className="container visa-how__grid">
        <div className="visa-how__intro">
          <p className="eyebrow">How it works</p>
          <h2 className="display" id="visa-how-title">From checklist to approval</h2>
        </div>
        <ol className="visa-how__steps">
          {HOW.map((st, i) => (
            <li key={st.title}>
              <span className="visa-how__num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <h3>{st.title}</h3>
              <p>{st.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Passport({ services, header }: { services: SiteContent['visa']; header: PageHeader | null }) {
  if (!services.length) return null;
  return (
    <section className="visa-passport" aria-labelledby="visa-passport-title">
      <div className="container visa-passport__grid">
        <div className="visa-passport__intro">
          <p className="eyebrow">Philippine passport</p>
          <h2 className="display" id="visa-passport-title">
            {header ? <>{header.title}{header.accent ? ` ${header.accent}` : ''}</> : 'Passport services'}
          </h2>
          <p className="visa-passport__lede">
            {header?.lede || 'New passports and renewals for Filipino citizens. Check what to bring, then apply online.'}
          </p>
          <Link className="btn btn--ghost" href="/passport">All passport services</Link>
        </div>
        <ul className="visa-passport__list">
          {services.map(s => (
            <li key={s.id}>
              <Link className="visa-passport__item" href={s.path}>
                <span className="visa-passport__name">{s.title}</span>
                {s.summary ? <span className="visa-passport__summary">{s.summary}</span> : null}
                <span className="visa-passport__meta">{feeText(s.fee)}{s.online ? ' · Apply online' : ''}</span>
                <span className="visa-passport__go" aria-hidden="true">See requirements</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function ManageApplication() {
  return (
    <section className="section section--dark visa-manage" aria-labelledby="visa-manage-title">
      <div className="container visa-manage__grid">
        <div className="visa-manage__intro">
          <p className="eyebrow">Already applied?</p>
          <h2 className="display" id="visa-manage-title">Manage your application online</h2>
          <p className="visa-manage__text">
            See everything you sent, change your answers or contact details, and add or replace documents until we
            complete your application. Our visa team is told about every change you save.
          </p>
          <Link className="btn btn--primary btn--lg" href="/my-application">View your application</Link>
        </div>
        <ol className="visa-manage__steps">
          <li><strong>Enter your reference and email</strong><span>The reference is in the email we sent when you applied, like DSV-261222-AB12.</span></li>
          <li><strong>Type the code we send you</strong><span>A one-time, 6-digit code goes to the email address you applied with.</span></li>
          <li><strong>Review and update</strong><span>Your answers, contact details and documents are all in one place.</span></li>
        </ol>
      </div>
    </section>
  );
}

export function VisaHub({ page, popular, passportHeader, content }: {
  page: CmsPage | null;
  popular: PopularCountry[];
  /** The Passport page's heading, for the passport section (a short default without it). */
  passportHeader: PageHeader | null;
  content: SiteContent;
}) {
  const countries = visaCountries(content.visa);
  return (
    <>
      <Hero header={page?.header || null} crumb={page?.title || 'Visa Assistance'} />
      <Popular popular={popular} total={countries.length} />
      <VisaDirectory />
      <HowItWorks />
      <Passport services={content.visa.filter(v => v.kind === 'passport')} header={passportHeader} />
      <ManageApplication />
      {page ? <Blocks blocks={page.body} content={content} /> : null}
    </>
  );
}
