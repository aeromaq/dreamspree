import type { Metadata } from 'next';
import { PageHead } from '@/components/layout/PageHead';
import { MyApplicationView } from '@/components/visa/MyApplication';
import { getSiteContent } from '@/lib/cms/content';

/* Where applicants view and change a visa or passport application they sent. They sign
   in with the reference and a one-time code emailed to the address they applied with;
   nothing about the application is in the page itself or its address. */
export const metadata: Metadata = {
  title: 'Your application',
  description: 'View or change the visa or passport application you sent to Dreamspree.',
  robots: { index: false, follow: false },
};

export default async function MyApplicationPage({ searchParams }: { searchParams: Promise<{ ref?: string | string[] }> }) {
  const [{ ref }, { company }] = await Promise.all([searchParams, getSiteContent()]);
  const reference = (Array.isArray(ref) ? ref[0] : ref || '').trim().toUpperCase().slice(0, 32);
  return (
    <>
      <PageHead crumbs={[{ label: 'Home', href: '/' }, { label: 'Visa', href: '/visa' }, { label: 'Your application' }]}
        title={<>Your <span className="em">application</span></>}
        lede="View what you sent, update your answers and documents, and see where it is up to." />
      <section className="section section--tight">
        <div className="container container--narrow">
          <MyApplicationView initialRef={reference} phones={company.phones} email={company.email} />
        </div>
      </section>
    </>
  );
}
