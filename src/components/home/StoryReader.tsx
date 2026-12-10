'use client';
import { PackageCard } from '@/components/cards/PackageCard';
import { Icon } from '@/components/ui/Icon';
import { NoticeBox } from '@/components/ui/NoticeBox';
import { Picture } from '@/components/ui/Picture';
import { useActions } from '@/components/providers/ActionsProvider';
import { useSiteContent } from '@/components/providers/ContentProvider';
import type { Story, TravelPackage } from '@/types';

/* Guide body from the CMS. Rich text is HTML that Wagtail's editor has already limited
   to safe formatting (paragraphs, headings, lists, bold, italic and links). */
export function StoryReader({ story: s }: { story: Story }) {
  const { openEnquiry } = useActions();
  const { packages } = useSiteContent();
  const chosen = s.body.find(b => b.type === 'related_packages');
  // Packages chosen in the CMS; otherwise up to two for the destination the guide is about
  const related: TravelPackage[] = chosen?.type === 'related_packages'
    ? chosen.ids.map(id => packages.find(p => p.id === id)).filter((p): p is TravelPackage => !!p)
    : packages.filter(p => s.title.toLowerCase().includes(p.destination.toLowerCase()) || s.id.includes(p.destinationId.split('-')[0])).slice(0, 2);
  return (
    <div className="story-body">
      <div className="story-hero"><Picture id={s.image} alt={s.title} w={900} h={506} label={s.category} /></div>
      {s.body.map((b, i) => {
        switch (b.type) {
          case 'text': return <div key={i} dangerouslySetInnerHTML={{ __html: b.html }} />;
          case 'image': return <figure key={i} className="story-hero"><Picture id={b.image} alt={b.image.alt} w={900} h={Math.round(900 * b.image.height / b.image.width)} /></figure>;
          case 'quote': return <blockquote key={i}><p>{b.quote}</p>{b.attribution ? <cite>{b.attribution}</cite> : null}</blockquote>;
          case 'notice': return <NoticeBox key={i} tone={b.tone} title={b.title} text={b.text} style={{ margin: '1rem 0' }} />;
          default: return null;
        }
      })}
      {related.length ? (
        <>
          <hr className="divider" />
          <h3>Related sample packages</h3>
          <div className="grid grid--2">{related.map(p => <PackageCard key={p.id} p={p} />)}</div>
        </>
      ) : null}
      <div className="cluster" style={{ marginTop: '1.5rem' }}>
        <button type="button" className="btn btn--dark" onClick={() => openEnquiry({ title: 'Ask a consultant about this', message: `I read “${s.title}” and would like advice on planning a similar trip.` })}>
          Ask a consultant <Icon name="arrowRight" className="arrow" />
        </button>
      </div>
    </div>
  );
}
