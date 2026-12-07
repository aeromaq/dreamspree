import Link from 'next/link';
import { ConsultButton } from '@/components/ui/ConsultButton';
import { Icon } from '@/components/ui/Icon';

export default function PackageNotFound() {
  return (
    <div className="container" style={{ padding: '8rem 0' }}>
      <div className="empty">
        <div className="empty__icon"><Icon name="map" /></div>
        <h3>We could not find that package</h3>
        <p>It may have been renamed or removed from the sample catalogue. Browse the current list instead.</p>
        <div className="cluster"><Link className="btn btn--primary" href="/explore">Browse packages</Link><ConsultButton className="btn btn--ghost">Talk to a consultant</ConsultButton></div>
      </div>
    </div>
  );
}
