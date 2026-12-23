import type { Metadata } from 'next';
import Link from 'next/link';
import { Blocks } from '@/components/blocks/Blocks';
import { CmsPageHead } from '@/components/blocks/CmsPageHead';
import { Icon } from '@/components/ui/Icon';
import { ServiceCards } from '@/components/visa/ServiceCards';
import { VisaFinder } from '@/components/visa/VisaFinder';
import { getInnerPage, getSiteContent } from '@/lib/cms/content';

/* Heading and the sections below the countries are edited in the CMS (Pages → Visa);
   each country is a page under it, with its visa types under that. */
// Matches REVALIDATE in src/lib/cms/api.ts (Next.js needs a literal here)
export const revalidate = 3600;

const getPage = () => getInnerPage('/visa', 'cms.VisaPage');

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage();
  return {
    title: page?.seoTitle || 'Visa and Passport Services',
    description: page?.description || undefined,
  };
}

const HOW = [
  { title: 'Choose your visa', text: 'See the documents, fees and processing time for your destination.' },
  { title: 'Apply online', text: 'Answer the application questions and upload scans of your documents.' },
  { title: 'We check everything', text: 'A consultant reviews your application and tells you what is missing.' },
  { title: 'Lodge and travel', text: 'We guide you through lodging and keep you posted until it is released.' },
];

export default async function VisaPage() {
  const [page, content] = await Promise.all([getPage(), getSiteContent()]);
  const passports = content.visa.filter(v => v.kind === 'passport');
  return (
    <>
      {page?.header ? <CmsPageHead header={page.header} crumb={page.title} /> : null}
      <VisaFinder />
      <section className="section section--sand">
        <div className="container">
          <div className="section-head"><div><p className="eyebrow">How it works</p><h2 className="display">From checklist to approval</h2></div></div>
          <div className="steps">
            {HOW.map(st => <div className="step" key={st.title}><div><h3>{st.title}</h3><p>{st.text}</p></div></div>)}
          </div>
          <p className="visa-applied"><Icon name="file" /> Already applied? <Link href="/my-application">View or change your application</Link></p>
        </div>
      </section>
      {passports.length ? (
        <section className="section" aria-labelledby="passport-title">
          <div className="container">
            <div className="section-head">
              <div><p className="eyebrow">Philippine passport</p><h2 className="display" id="passport-title">Passport services</h2></div>
              <div className="section-head__actions"><Link className="btn btn--ghost" href="/passport">All passport services <Icon name="arrowRight" /></Link></div>
            </div>
            <ServiceCards items={passports} />
          </div>
        </section>
      ) : null}
      {page ? <Blocks blocks={page.body} content={content} /> : null}
    </>
  );
}
