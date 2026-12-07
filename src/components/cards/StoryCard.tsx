'use client';
import { Picture } from '@/components/ui/Picture';
import { useActions } from '@/components/providers/ActionsProvider';
import type { Story } from '@/types';

export function StoryCard({ s }: { s: Story }) {
  const { openStory } = useActions();
  return (
    <button type="button" className="card story-card" aria-haspopup="dialog" onClick={() => openStory(s.id)}>
      <div className="card__media"><Picture id={s.image} alt={s.title} w={640} h={400} label={s.category} /></div>
      <div className="story-card__body">
        <span className="story-card__cat">{s.category}</span>
        <h3 className="story-card__title">{s.title}</h3>
        <p className="story-card__excerpt">{s.excerpt}</p>
        <div className="story-card__foot"><span>{s.date}</span><span>{s.readTime} read</span></div>
      </div>
    </button>
  );
}
