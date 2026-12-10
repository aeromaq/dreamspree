import { PageHead } from '@/components/layout/PageHead';
import { Picture } from '@/components/ui/Picture';
import type { PageHeader } from '@/lib/cms/blocks';
import { ActionButton } from './ActionButton';

/** The heading band of an inner page, as edited in the CMS ("Page heading"). */
export function CmsPageHead({ header, crumb }: { header: PageHeader; crumb: string }) {
  const variant = header.image ? 'page-head--image' : header.style === 'dark' ? 'page-head--dark' : '';
  const onDark = !!variant;
  const actions = header.badges.length || header.actions.length ? (
    <>
      {header.badges.map(t => <span key={t} className={onDark ? 'badge' : 'badge badge--demo'}>{t}</span>)}
      {header.actions.map((a, i) => <ActionButton key={`${a.label}-${i}`} a={a} />)}
    </>
  ) : undefined;
  return (
    <PageHead
      className={variant}
      media={header.image ? <Picture id={header.image} alt="" w={1800} h={600} q={65} eager noFade /> : undefined}
      crumbs={[{ label: 'Home', href: '/' }, { label: crumb }]}
      title={<>{header.title}{header.accent ? <> <span className="em">{header.accent}</span></> : null}</>}
      lede={header.lede || undefined}
      actions={actions}
    />
  );
}
