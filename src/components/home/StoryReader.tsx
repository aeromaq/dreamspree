'use client';
import { PackageCard } from '@/components/cards/PackageCard';
import { Icon } from '@/components/ui/Icon';
import { Picture } from '@/components/ui/Picture';
import { useActions } from '@/components/providers/ActionsProvider';
import { packages } from '@/data/packages';
import type { Story } from '@/types';

/* Story body HTML is authored in our own mock data (no user input), so rendering it is safe.
   With the CMS it becomes a Wagtail rich-text field, which the API returns already sanitised. */
export function StoryReader({ story: s }: { story: Story }) {
  const { openEnquiry } = useActions();
  const related = packages.filter(p => s.title.toLowerCase().includes(p.destination.toLowerCase()) || s.id.includes(p.destinationId.split('-')[0])).slice(0, 2);
  return (
    <div className="story-body">
      <div className="story-hero"><Picture id={s.image} alt={s.title} w={900} h={506} label={s.category} /></div>
      <div dangerouslySetInnerHTML={{ __html: s.body }} />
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
