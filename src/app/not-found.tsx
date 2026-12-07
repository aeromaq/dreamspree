import type { Metadata } from 'next';
import Link from 'next/link';
import { ConsultButton } from '@/components/ui/ConsultButton';
import { Icon } from '@/components/ui/Icon';

export const metadata: Metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <div className="container" style={{ padding: '8rem 0' }}>
      <div className="empty">
        <div className="empty__icon"><Icon name="compass" /></div>
        <h3>We could not find that page</h3>
        <p>The link may be out of date. Start from the homepage, browse packages, or ask a consultant.</p>
        <div className="cluster" style={{ justifyContent: 'center' }}>
          <Link className="btn btn--primary" href="/">Back to home</Link>
          <Link className="btn btn--ghost" href="/explore">Browse packages</Link>
          <ConsultButton className="btn btn--ghost">Talk to a consultant</ConsultButton>
        </div>
      </div>
    </div>
  );
}
