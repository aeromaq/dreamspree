/* Draws the sections staff arrange in the CMS (homepage, Explore, Visa, About and
   other standard pages), in their order. Each section type matches a block in the
   API's block library (apps/cms/blocks.py) and reuses the original page markup, so
   CMS-built pages look the same as the hand-built ones did. */
import type { CSSProperties, ReactNode } from 'react';
import { DestinationCard } from '@/components/cards/DestinationCard';
import { PackageCard } from '@/components/cards/PackageCard';
import { ServiceCard } from '@/components/cards/ServiceCard';
import { StoryCard } from '@/components/cards/StoryCard';
import { CustomTripCard } from '@/components/home/CustomTripBand';
import { HeroCarousel } from '@/components/home/HeroCarousel';
import { SearchWidget } from '@/components/home/SearchWidget';
import { Icon } from '@/components/ui/Icon';
import { NoticeBox } from '@/components/ui/NoticeBox';
import { Picture } from '@/components/ui/Picture';
import { Rail } from '@/components/ui/Rail';
import type { Block, BlockOf, Feature as FeatureValue, Heading, SectionSettings, SideCard } from '@/lib/cms/blocks';
import type { SiteContent } from '@/lib/content';
import { Actions } from './ActionButton';

type Ctx = { content: SiteContent };
type WithCompany = { company?: SiteContent['company'] };

const Check = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>;
const ON_DARK: CSSProperties = { color: 'rgba(255,255,255,.8)' };
const NOTE_ON_DARK: CSSProperties = { color: 'rgba(255,255,255,.6)' };

function byIds<T extends { id: string }>(refs: ({ id: string } | null)[], all: T[]): T[] {
  return refs.map(r => (r ? all.find(x => x.id === r.id) : undefined)).filter((x): x is T => !!x);
}

const titleId = (b: { id: string }) => `s-${b.id}-title`;

function Section({ s, labelledBy, label, className = '', container = 'container', children }: {
  s: SectionSettings; labelledBy?: string; label?: string; className?: string; container?: string; children: ReactNode;
}) {
  const theme = s.theme && s.theme !== 'default' ? ` section--${s.theme}` : '';
  return (
    <section className={`section${theme}${s.tight ? ' section--tight' : ''}${className ? ` ${className}` : ''}`}
      id={s.anchor || undefined} aria-labelledby={labelledBy} aria-label={labelledBy ? undefined : label}>
      <div className={container}>{children}</div>
    </section>
  );
}

/** Eyebrow, heading (with the green accent words) and lede. */
function Title({ h, id, dark, ledeStyle }: { h: Heading; id: string; dark?: boolean; ledeStyle?: CSSProperties }) {
  return (
    <>
      {h.eyebrow ? <p className="eyebrow">{h.eyebrow}</p> : null}
      <h2 className="display" id={id}>{h.title}{h.accent ? <> <span className="em">{h.accent}</span></> : null}</h2>
      {h.lede ? <p className="lede" style={{ ...(dark ? ON_DARK : null), ...ledeStyle }}>{h.lede}</p> : null}
    </>
  );
}

function SectionHead({ h, id, aside, center }: { h: Heading; id: string; aside?: ReactNode; center?: boolean }) {
  if (!h.title && !h.eyebrow) return null;
  return (
    <div className="section-head" data-reveal style={center ? { justifyContent: 'center', textAlign: 'center' } : undefined}>
      <div>
        {center && h.eyebrow ? <p className="eyebrow" style={{ justifyContent: 'center' }}>{h.eyebrow}</p> : null}
        <Title h={center ? { ...h, eyebrow: '' } : h} id={id} />
      </div>
      {aside ? <div className="section-head__actions">{aside}</div> : null}
    </div>
  );
}

const Feature = ({ f }: { f: FeatureValue }) => (
  <div className="feature"><div className="feature__icon"><Icon name={f.icon} /></div><div><h3>{f.title}</h3>{f.text ? <p>{f.text}</p> : null}</div></div>
);

function Ticks({ card, dark }: { card: SideCard; dark?: boolean }) {
  if (dark) {
    return (
      <div className="consultant-card" data-reveal>
        {card.title ? <h3>{card.title}</h3> : null}
        {card.points.length ? <ul>{card.points.map(t => <li key={t}><Check />{t}</li>)}</ul> : null}
        {card.note ? <p className="small" style={{ ...NOTE_ON_DARK, margin: 0 }}>{card.note}</p> : null}
      </div>
    );
  }
  return (
    <div className="info-card" data-reveal style={{ padding: '2rem' }}>
      {card.title ? <h3 style={{ fontSize: 'var(--fs-lg)', marginBottom: '1rem' }}>{card.title}</h3> : null}
      {card.points.length ? <ul className="ticks" style={{ gap: '.75rem' }}>{card.points.map(t => <li key={t}>{t}</li>)}</ul> : null}
      {card.note ? <><hr className="divider" /><p className="small muted">{card.note}</p></> : null}
    </div>
  );
}

const hasCard = (c?: SideCard) => !!c && !!(c.title || c.points.length || c.note);

/* ---------- Sections ---------- */

function DestinationGrid({ b, content }: { b: BlockOf<'destination_grid'> } & Ctx) {
  const v = b.value;
  const list = byIds(v.destinations, content.destinations);
  return (
    <Section s={v.settings} labelledBy={titleId(b)}>
      <SectionHead h={v.heading} id={titleId(b)} aside={v.actions.length ? <Actions actions={v.actions} className="cluster" /> : null} />
      <Rail label={v.heading.title || 'Destinations'} className="dest-rail-home">{list.map(d => <DestinationCard key={d.id} d={d} />)}</Rail>
    </Section>
  );
}

function PackageGrid({ b, content }: { b: BlockOf<'package_grid'> } & Ctx) {
  const v = b.value;
  const list = byIds(v.packages, content.packages);
  const aside = v.badge || v.actions.length ? <>{v.badge ? <span className="badge badge--demo">{v.badge}</span> : null}<Actions actions={v.actions} className="cluster" /></> : null;
  return (
    <Section s={v.settings} labelledBy={titleId(b)}>
      <SectionHead h={v.heading} id={titleId(b)} aside={aside} />
      <Rail label={v.heading.title || 'Packages'} mobileOnly className="pkg-rail">{list.map(p => <PackageCard key={p.id} p={p} />)}</Rail>
    </Section>
  );
}

function ServiceGrid({ b, content }: { b: BlockOf<'service_grid'> } & Ctx) {
  const v = b.value;
  const list = byIds(v.services, content.services);
  return (
    <Section s={v.settings} labelledBy={titleId(b)}>
      <SectionHead h={v.heading} id={titleId(b)} />
      <div className="svc-list" data-stagger>{list.map(s => <ServiceCard key={s.id} s={s} />)}</div>
    </Section>
  );
}

function StoryGrid({ b, content }: { b: BlockOf<'story_grid'> } & Ctx) {
  const v = b.value;
  const list = byIds(v.stories, content.stories);
  return (
    <Section s={v.settings} labelledBy={titleId(b)}>
      <SectionHead h={v.heading} id={titleId(b)} />
      <div className="grid grid--3" data-stagger>{list.map(s => <StoryCard key={s.id} s={s} />)}</div>
    </Section>
  );
}

function SplitFeature({ b }: { b: BlockOf<'split_feature'> }) {
  const v = b.value;
  const media = (
    <div className="media-stack" data-reveal>
      <div className="media-stack__main"><Picture id={v.main_image} w={900} h={1125} alt={v.main_image?.alt || ''} label={v.tag_title || 'Photo'} /></div>
      {v.small_image ? <div className="media-stack__float"><Picture id={v.small_image} w={600} h={600} alt={v.small_image.alt} label="Photo" /></div> : null}
      {v.tag_title || v.tag_text ? (
        <div className="media-stack__tag"><Icon name={v.tag_icon} /><div><strong>{v.tag_title}</strong>{v.tag_text}</div></div>
      ) : null}
    </div>
  );
  const text = (
    <div data-reveal>
      <Title h={v.heading} id={titleId(b)} ledeStyle={{ margin: '.75rem 0 1.5rem' }} />
      {v.body ? <div className="flow about-story" dangerouslySetInnerHTML={{ __html: v.body }} /> : null}
      {v.features.length ? <div className="stack" data-stagger style={v.body ? { marginTop: '1.5rem' } : undefined}>{v.features.map(f => <Feature key={f.title} f={f} />)}</div> : null}
      <Actions actions={v.actions} style={{ marginTop: '2rem' }} />
    </div>
  );
  return (
    <Section s={v.settings} labelledBy={titleId(b)}>
      <div className="split">{v.image_side === 'right' ? <>{text}{media}</> : <>{media}{text}</>}</div>
    </Section>
  );
}

function NumberedCardsBand({ b }: { b: BlockOf<'numbered_cards_band'> }) {
  const v = b.value;
  // A light panel in the logo's sky blue: the visa help is information, not an alarm
  return (
    <Section s={{ ...v.settings, theme: 'default' }} labelledBy={titleId(b)}>
      <div className="promo-band" data-reveal>
        <div className="promo-band__text">
          <Title h={v.heading} id={titleId(b)} />
          <div className="cluster promo-band__actions">
            <Actions actions={v.actions} className="cluster" />
            {v.note ? <span className="small muted">{v.note}</span> : null}
          </div>
        </div>
        {v.cards.length ? (
          <ol className="promo-band__steps">
            {v.cards.map(c => <li key={c.title}><strong>{c.title}</strong>{c.text ? <span>{c.text}</span> : null}</li>)}
          </ol>
        ) : null}
      </div>
    </Section>
  );
}

function CustomTrip({ b }: { b: BlockOf<'custom_trip'> }) {
  const v = b.value;
  return (
    <Section s={v.settings} labelledBy={titleId(b)} container="container custom-band">
      <div data-reveal>
        <Title h={v.heading} id={titleId(b)} />
        {v.points.length ? <ul className="custom-band__points">{v.points.map(p => <li key={p}>{p}</li>)}</ul> : null}
      </div>
      <CustomTripCard />
    </Section>
  );
}

function Steps({ b }: { b: BlockOf<'steps'> }) {
  const v = b.value;
  return (
    <Section s={v.settings} labelledBy={titleId(b)}>
      <SectionHead h={v.heading} id={titleId(b)} center={v.centered} />
      <div className="steps" data-stagger>
        {v.steps.map(st => <div className="step" key={st.title}><div className="step__num"><Icon name={st.icon} /></div><div><h3>{st.title}</h3>{st.text ? <p>{st.text}</p> : null}</div></div>)}
      </div>
    </Section>
  );
}

function FeatureGrid({ b }: { b: BlockOf<'feature_grid'> }) {
  const v = b.value;
  const titled = !!v.heading.title;
  return (
    <Section s={v.settings} labelledBy={titled ? titleId(b) : undefined} label="Highlights">
      <SectionHead h={v.heading} id={titleId(b)} />
      <div className="grid grid--3" data-stagger>
        {v.features.map(f => (
          <div className="value" key={f.title}><div className="feature__icon"><Icon name={f.icon} /></div><h3>{f.title}</h3>{f.text ? <p>{f.text}</p> : null}</div>
        ))}
      </div>
    </Section>
  );
}

function ValueGrid({ b }: { b: BlockOf<'value_grid'> }) {
  const v = b.value;
  return (
    <Section s={v.settings} labelledBy={titleId(b)}>
      <SectionHead h={v.heading} id={titleId(b)} />
      <div className="values" data-stagger>
        {v.values.map(x => (
          <div className="value" key={x.title}>
            <div className="feature__icon"><Icon name={x.icon} /></div>
            <h3>{x.title}</h3>
            {/* Rich text from the CMS (limited to bold, italic and links by the editor) */}
            <div dangerouslySetInnerHTML={{ __html: x.text }} />
          </div>
        ))}
      </div>
    </Section>
  );
}

function StatementCards({ b }: { b: BlockOf<'statement_cards'> }) {
  const v = b.value;
  return (
    <Section s={v.settings} labelledBy={titleId(b)}>
      <SectionHead h={v.heading} id={titleId(b)} />
      <div className="mv-grid" data-stagger>
        {v.cards.map((c, i) => (
          <article className="mv-card" key={c.label} aria-labelledby={`${titleId(b)}-${i}`}>
            <div className="mv-card__icon"><Icon name={c.icon} /></div>
            <p className="mv-card__label" id={`${titleId(b)}-${i}`}>{c.label}</p>
            <h3 className="mv-card__tagline">{c.tagline}</h3>
            <p>{c.text}</p>
          </article>
        ))}
      </div>
    </Section>
  );
}

function ChecklistSteps({ b }: { b: BlockOf<'checklist_steps'> }) {
  const v = b.value;
  return (
    <Section s={v.settings} labelledBy={titleId(b)}>
      <SectionHead h={v.heading} id={titleId(b)} aside={v.badge ? <span className="badge badge--demo">{v.badge}</span> : null} />
      <div className="verify-steps" data-stagger>
        {v.items.map(x => <div className="verify-step" key={x.title}><h3>{x.title}</h3>{x.text ? <p>{x.text}</p> : null}</div>)}
      </div>
      {v.notice?.text ? <NoticeBox tone={v.notice.tone} title={v.notice.title} text={v.notice.text} style={{ marginTop: '1.5rem' }} reveal /> : null}
    </Section>
  );
}

function CtaBand({ b, company }: { b: BlockOf<'cta_band'> } & WithCompany) {
  const v = b.value;
  const text = (dark: boolean) => (
    <div data-reveal={dark ? '' : undefined}>
      <Title h={v.heading} id={titleId(b)} dark={dark} ledeStyle={{ margin: '.75rem 0 1.5rem' }} />
      <Actions actions={v.actions} />
      {v.note ? <p className="small" style={{ ...(dark ? NOTE_ON_DARK : null), margin: v.actions.length ? '1rem 0 0' : 0 }}>{v.note}</p> : null}
    </div>
  );
  // With a photo: the photo beside the message, and where to find the team
  if (v.background_image) {
    return (
      <Section s={{ ...v.settings, theme: 'default' }} labelledBy={titleId(b)}>
        <div className="visit" data-reveal>
          <figure className="visit__media">
            <Picture id={v.background_image} w={900} h={900} alt={v.background_image.alt || ''} label="Dreamspree" />
          </figure>
          <div className="visit__text">
            {text(false)}
            {hasCard(v.card) ? (
              <div className="visit__card">
                {v.card.title ? <h3>{v.card.title}</h3> : null}
                {v.card.points.length ? <ul>{v.card.points.map(t => <li key={t}>{t}</li>)}</ul> : null}
              </div>
            ) : null}
            {company && (company.address || company.hours) ? (
              <p className="visit__where"><strong>Visit us</strong>{[company.address, company.hours].filter(Boolean).join(' · ')}</p>
            ) : null}
            {v.card?.note ? <p className="small muted" style={{ margin: 0 }}>{v.card.note}</p> : null}
          </div>
        </div>
      </Section>
    );
  }
  const dark = v.settings.theme === 'dark';
  return (
    <Section s={v.settings} labelledBy={titleId(b)}>
      <div className="cta-band__grid">{text(dark)}{hasCard(v.card) ? <Ticks card={v.card} dark={dark} /> : null}</div>
    </Section>
  );
}

function Contact({ b, content }: { b: BlockOf<'contact'> } & Ctx) {
  const v = b.value;
  const c = content.company;
  const tel = (p: string) => `tel:${p.replace(/\s/g, '')}`;
  return (
    <Section s={v.settings} labelledBy={titleId(b)}>
      <div className="split">
        <div data-reveal>
          <Title h={v.heading} id={titleId(b)} ledeStyle={{ margin: '1rem 0 1.5rem' }} />
          <ul className="contact-list">
            {c.address ? <li><Icon name="pin" /><span>{c.address}</span></li> : null}
            {c.phones.length ? <li><Icon name="phone" /><span>{c.phones.map((p, i) => <span key={p}>{i ? ' · ' : ''}<a href={tel(p)}>{p}</a></span>)}</span></li> : null}
            {c.email ? <li><Icon name="mail" /><span><a href={`mailto:${c.email}`}>{c.email}</a></span></li> : null}
            {c.hours ? <li><Icon name="clock" /><span>{c.hours}</span></li> : null}
          </ul>
          <Actions actions={v.actions} style={{ marginTop: '1.5rem' }} />
        </div>
        {hasCard(v.card) ? <Ticks card={v.card} /> : null}
      </div>
    </Section>
  );
}

function ChipGroups({ b }: { b: BlockOf<'chip_groups'> }) {
  const v = b.value;
  const titled = !!v.heading.title;
  return (
    <Section s={v.settings} labelledBy={titled ? titleId(b) : undefined} label={v.groups[0]?.title}>
      <SectionHead h={v.heading} id={titleId(b)} />
      <div className="more-dest" data-reveal>
        {v.groups.map((g, i) => (
          <div className="more-dest__group" key={g.title}>
            <h3>{g.title}</h3>
            <Actions actions={g.chips} className="cluster" style={{ gap: 6 }} />
            {v.note && i === v.groups.length - 1 ? <p className="small muted" style={{ margin: '.5rem 0 0' }}>{v.note}</p> : null}
          </div>
        ))}
      </div>
    </Section>
  );
}

function RichText({ b }: { b: BlockOf<'rich_text'> }) {
  const v = b.value;
  const titled = !!v.heading.title;
  return (
    <Section s={v.settings} labelledBy={titled ? titleId(b) : undefined} label="Text">
      <SectionHead h={v.heading} id={titleId(b)} />
      {/* Rich text from the CMS: the editor only allows headings, lists, bold, italic and links */}
      <div className="flow" style={{ maxWidth: '72ch' }} dangerouslySetInnerHTML={{ __html: v.body }} />
    </Section>
  );
}

/* ---------- The list ---------- */

function BlockView({ b, content }: { b: Block } & Ctx) {
  switch (b.type) {
    case 'hero_carousel': return b.value.slides.length ? <HeroCarousel slides={b.value.slides} autoplaySeconds={b.value.autoplay_seconds} /> : null;
    case 'search_panel': return <div className="container search-dock"><SearchWidget defaultTab={b.value.default_tab} /></div>;
    case 'feature_row': return (
      <div className="container">
        <ul className="trust-row" data-stagger>{b.value.features.map(f => <li key={f.title}><strong>{f.title}</strong>{f.text ? <span>{f.text}</span> : null}</li>)}</ul>
      </div>
    );
    case 'destination_grid': return <DestinationGrid b={b} content={content} />;
    case 'package_grid': return <PackageGrid b={b} content={content} />;
    case 'service_grid': return <ServiceGrid b={b} content={content} />;
    case 'story_grid': return <StoryGrid b={b} content={content} />;
    case 'split_feature': return <SplitFeature b={b} />;
    case 'numbered_cards_band': return <NumberedCardsBand b={b} />;
    case 'custom_trip': return <CustomTrip b={b} />;
    case 'steps': return <Steps b={b} />;
    case 'feature_grid': return <FeatureGrid b={b} />;
    case 'value_grid': return <ValueGrid b={b} />;
    case 'statement_cards': return <StatementCards b={b} />;
    case 'checklist_steps': return <ChecklistSteps b={b} />;
    case 'cta_band': return <CtaBand b={b} company={content.company} />;
    case 'contact': return <Contact b={b} content={content} />;
    case 'chip_groups': return <ChipGroups b={b} />;
    case 'rich_text': return <RichText b={b} />;
    case 'notice': return b.value.notice?.text ? (
      <Section s={b.value.settings} label="Notice"><NoticeBox tone={b.value.notice.tone} title={b.value.notice.title} text={b.value.notice.text} reveal /></Section>
    ) : null;
    default: return null;
  }
}

export function Blocks({ blocks, content }: { blocks: Block[] } & Ctx) {
  return <>{blocks.map(b => <BlockView key={b.id} b={b} content={content} />)}</>;
}
