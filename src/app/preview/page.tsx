import type { Metadata } from 'next';
import Link from 'next/link';
import { Blocks } from '@/components/blocks/Blocks';
import { CmsPageHead } from '@/components/blocks/CmsPageHead';
import { ExploreCatalogue, type ExploreQuery } from '@/components/explore/ExploreCatalogue';
import { StoryReader } from '@/components/home/StoryReader';
import { PackageView } from '@/components/packages/PackageView';
import { ServiceCards } from '@/components/visa/ServiceCards';
import { ServiceView } from '@/components/visa/ServiceView';
import { VisaHub } from '@/components/visa/hub/VisaHub';
import { cmsPreview } from '@/lib/cms/api';
import { getSiteContent } from '@/lib/cms/content';
import { toPackage, toPage, toPopular, toServiceDetail, toStory } from '@/lib/cms/map';
import type {
  ApiInnerPage, ApiPackage, ApiPage, ApiPassportPage, ApiServicePage, ApiStory, ApiVisaCountryPage, ApiVisaPage,
} from '@/lib/cms/types';
import { PageHead } from '@/components/layout/PageHead';
import type { SiteContent } from '@/lib/content';
import { param, type SearchParams } from '@/lib/search-params';

/* The admin's Preview button opens this page (inside the editor) with a signed token.
   It draws the page being edited, including unsaved changes, with the website's own
   components. Everything around it (menu, footer, other pages) is the published site. */
export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Preview', robots: { index: false, follow: false } };

const EMPTY_QUERY: ExploreQuery = {
  q: '', dest: '', type: '', sort: '', pax: '', date: '', adults: '', children: '', group: false,
  when: '', depart: '', ret: '', month: '', nights: '',
};

function PreviewBar({ children }: { children: React.ReactNode }) {
  return <div className="preview-bar" role="status"><strong>Preview</strong> {children}</div>;
}

function Message({ title, text }: { title: string; text: string }) {
  return (
    <section className="section">
      <div className="container flow" style={{ maxWidth: '60ch' }}>
        <h1 className="display">{title}</h1>
        <p className="lede">{text}</p>
        <p><Link className="btn btn--ghost" href="/">Go to the website</Link></p>
      </div>
    </section>
  );
}

function PreviewBody({ raw, content }: { raw: ApiPage; content: SiteContent }) {
  switch (raw.meta.type) {
    case 'cms.HomePage':
      return <Blocks blocks={toPage(raw as ApiInnerPage).body} content={content} />;
    case 'cms.VisaPage':
      return <VisaHub page={toPage(raw as ApiVisaPage)} popular={toPopular((raw as ApiVisaPage).popular)} passportHeader={null} content={content} />;
    case 'cms.StandardPage':
    case 'cms.ExplorePage':
    case 'cms.PassportPage': {
      const page = toPage(raw as ApiInnerPage);
      return (
        <>
          {page.header ? <CmsPageHead header={page.header} crumb={page.title} /> : null}
          {raw.meta.type === 'cms.ExplorePage' ? <ExploreCatalogue query={EMPTY_QUERY} /> : null}
          {raw.meta.type === 'cms.PassportPage' ? <section className="section"><div className="container"><ServiceCards items={(raw as ApiPassportPage).services} /></div></section> : null}
          <Blocks blocks={page.body} content={content} />
        </>
      );
    }
    case 'cms.VisaCountryPage': {
      const c = raw as ApiVisaCountryPage;
      return (
        <>
          <PageHead crumbs={[{ label: 'Home', href: '/' }, { label: 'Visa', href: '/visa' }, { label: c.title }]}
            title={<>{c.title} <span className="em">visa</span></>} lede={c.intro || undefined} />
          <section className="section"><div className="container"><ServiceCards items={c.services} /></div></section>
        </>
      );
    }
    case 'cms.VisaTypePage':
    case 'cms.PassportServicePage': {
      const s = toServiceDetail(raw as ApiServicePage);
      const crumbs = s.kind === 'passport'
        ? [{ label: 'Home', href: '/' }, { label: 'Passport', href: '/passport' }, { label: s.title }]
        : [{ label: 'Home', href: '/' }, { label: 'Visa', href: '/visa' }, { label: s.country?.title || '', href: s.country?.path }, { label: s.title }];
      return <ServiceView s={{ ...s, online: false }} cartId={`preview-${s.pageId}`} crumbs={crumbs} />;
    }
    case 'cms.PackagePage': {
      const pkg = toPackage(raw as ApiPackage);
      return <article className="pkg-hero"><PackageView id={pkg.id} query={{}} pkg={pkg} /></article>;
    }
    case 'cms.StoryPage': {
      const story = toStory(raw as ApiStory);
      return (
        <section className="section">
          <div className="container" style={{ maxWidth: 860 }}>
            <p className="eyebrow">{story.category}</p>
            <h1 className="display">{story.title}</h1>
            <p className="muted">{story.readTime} read · {story.date}</p>
            <StoryReader story={story} />
          </div>
        </section>
      );
    }
    default:
      return <Message title={raw.title} text="This is a folder. Its packages or guides are previewed one by one: open one of them and click Preview." />;
  }
}

export default async function PreviewPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const contentType = param(sp, 'content_type'), token = param(sp, 'token');
  const [raw, content] = await Promise.all([
    contentType && token ? cmsPreview(contentType, token) : null,
    getSiteContent(),
  ]);
  if (!raw) {
    return <Message title="This preview has expired" text="Preview links work for a day. Go back to the editor and click Preview again." />;
  }
  return (
    <>
      <PreviewBar>Unsaved changes are shown here. Nothing on this page is live until it is published.</PreviewBar>
      <PreviewBody raw={raw} content={content} />
    </>
  );
}
