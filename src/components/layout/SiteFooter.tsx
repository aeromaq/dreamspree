import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { company } from '@/data/company';

const tel = (p: string) => `tel:${p.replace(/\s/g, '')}`;

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            {/* eslint-disable-next-line @next/next/no-img-element -- small static logo */}
            <img className="brand__logo" src="/assets/img/dreamspree-logo.png" alt="Dreamspree Travel & Tours" width={150} height={60} />
            <p>Dreamspree Travel &amp; Tours has designed domestic and international trips for Filipino travelers since 2014. Curated packages, visa assistance and a human consultant who stands behind your whole trip.</p>
          </div>
          <div className="footer-col">
            <h4>Services</h4>
            <ul>
              <li><Link href="/explore">Tours &amp; Packages</Link></li>
              <li><Link href="/visa">Visa Assistance</Link></li>
              <li><Link href="/#services">Flights &amp; Hotels</Link></li>
              <li><Link href="/#services">Private Transportation</Link></li>
              <li><Link href="/#services">Cruises &amp; Insurance</Link></li>
              <li><Link href="/#services">Corporate Travel</Link></li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>Destinations</h4>
            <ul>
              <li><Link href="/explore?dest=japan">Japan</Link></li>
              <li><Link href="/explore?dest=south-korea">South Korea</Link></li>
              <li><Link href="/explore?dest=taiwan">Taiwan</Link></li>
              <li><Link href="/explore?dest=hong-kong">Hong Kong</Link></li>
              <li><Link href="/explore?dest=vietnam">Vietnam</Link></li>
              <li><Link href="/explore?type=domestic">Philippines</Link></li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>Contact</h4>
            <ul className="footer-contact">
              <li><Icon name="pin" /><span>{company.address}</span></li>
              <li><Icon name="phone" /><span><a href={tel(company.phones[0])}>{company.phones[0]}</a><br /><a href={tel(company.phones[1])}>{company.phones[1]}</a></span></li>
              <li><Icon name="mail" /><span><a href={`mailto:${company.email}`}>{company.email}</a></span></li>
              <li><Icon name="clock" /><span>{company.hours}</span></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Dreamspree Travel &amp; Tours. Established 2014.</span>
          <span className="demo-note">Design prototype for stakeholder review. Packages, prices, departures and policies shown are illustrative sample data, not live offers.</span>
        </div>
      </div>
    </footer>
  );
}
