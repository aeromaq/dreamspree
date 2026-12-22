import { PageHead } from '@/components/layout/PageHead';
import type { ServiceDetail } from '@/types';
import { ApplicationWizard } from './ApplicationWizard';

export function ApplyPage({ s, crumbs }: { s: ServiceDetail; crumbs: { label: string; href?: string }[] }) {
  return (
    <>
      <PageHead crumbs={crumbs} title={<>Apply for a <span className="em">{s.name.toLowerCase()}</span></>}
        lede="About 15 minutes. Your answers stay in this browser tab until you send them, and a consultant checks everything before anything is lodged." />
      <section className="section section--tight">
        <div className="container container--narrow">
          <ApplicationWizard s={s} backHref={s.path} />
        </div>
      </section>
    </>
  );
}
