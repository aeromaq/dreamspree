import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { getSiteContent } from '@/lib/cms/content';

const tel = (p: string) => `tel:${p.replace(/\s/g, '')}`;

/** Footer: description, link columns and contact details, all edited in the CMS (Settings). */
export async function SiteFooter() {
  const { company, nav } = await getSiteContent();
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            {/* eslint-disable-next-line @next/next/no-img-element -- small static logo */}
            <img className="brand__logo" src="/assets/img/dreamspree-logo.png" alt={company.name} width={150} height={60} />
            {company.footerBlurb ? <p>{company.footerBlurb}</p> : null}
          </div>
          {nav.footer.map(col => (
            <div className="footer-col" key={col.title}>
              <h4>{col.title}</h4>
              <ul>{col.links.map(l => <li key={l.href + l.label}><Link href={l.href}>{l.label}</Link></li>)}</ul>
            </div>
          ))}
          <div className="footer-col">
            <h4>Contact</h4>
            <ul className="footer-contact">
              {company.address ? <li><Icon name="pin" /><span>{company.address}</span></li> : null}
              {company.phones.length ? (
                <li><Icon name="phone" /><span>{company.phones.map((p, i) => <span key={p}>{i ? <br /> : null}<a href={tel(p)}>{p}</a></span>)}</span></li>
              ) : null}
              {company.email ? <li><Icon name="mail" /><span><a href={`mailto:${company.email}`}>{company.email}</a></span></li> : null}
              {company.hours ? <li><Icon name="clock" /><span>{company.hours}</span></li> : null}
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} {company.name}. Established {company.founded}.</span>
          {company.footerNote ? <span className="demo-note">{company.footerNote}</span> : null}
        </div>
      </div>
    </footer>
  );
}
