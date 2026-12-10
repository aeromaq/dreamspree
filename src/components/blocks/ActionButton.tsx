'use client';
/* A button or link edited in the CMS. It can open a page, the consultant form, an
   enquiry with details filled in, the custom trip builder, or call the main number. */
import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { useActions } from '@/components/providers/ActionsProvider';
import { useSiteContent } from '@/components/providers/ContentProvider';
import { Icon } from '@/components/ui/Icon';
import type { Action } from '@/lib/cms/blocks';

const STYLE: Record<Action['style'], string> = {
  primary: 'btn btn--primary', lime: 'btn btn--lime', dark: 'btn btn--dark', ghost: 'btn btn--ghost',
  ghost_light: 'btn btn--ghost-light', chip: 'chip',
};

export const actionClass = (a: Action) => `${STYLE[a.style] || STYLE.primary}${a.large && a.style !== 'chip' ? ' btn--lg' : ''}`;

/** Links styled as bright or outline buttons get the arrow, as on the original pages. */
const withArrow = (a: Action) => a.action === 'link' && (a.style === 'lime' || a.style === 'ghost');

export function ActionButton({ a, className, extra }: { a: Action; className?: string; extra?: Record<string, string> }) {
  const { openConsult, openEnquiry, openCustomTrip } = useActions();
  const { company } = useSiteContent();
  const cls = className ?? actionClass(a);
  const phone = company.phones[0] || '';
  const label: ReactNode = a.label.replace('{phone}', phone);
  const arrow = withArrow(a) ? <> <Icon name="arrowRight" className="arrow" /></> : null;

  switch (a.action) {
    case 'consult':
      return <button type="button" className={cls} onClick={openConsult} {...extra}>{label}</button>;
    case 'enquiry':
      return (
        <button type="button" className={cls} {...extra} onClick={() => openEnquiry({
          service: a.enquiry?.service || 'consult', destination: a.enquiry?.destination || '',
          title: a.enquiry?.title || a.label, message: a.enquiry?.message || '',
        })}>{label}</button>
      );
    case 'custom_trip':
      return <button type="button" className={cls} onClick={() => openCustomTrip({ where: a.where || '' })} {...extra}>{label}</button>;
    case 'call':
      return phone ? <a className={cls} href={`tel:${phone.replace(/\s/g, '')}`} rel="nofollow" {...extra}>{label}</a> : null;
    default: {
      const href = a.href || '/';
      if (/^https?:\/\//.test(href)) return <a className={cls} href={href} target="_blank" rel="noopener noreferrer" {...extra}>{label}{arrow}</a>;
      if (href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return <a className={cls} href={href} {...extra}>{label}{arrow}</a>;
      return <Link className={cls} href={href} {...extra}>{label}{arrow}</Link>;
    }
  }
}

/** Several actions side by side. */
export function Actions({ actions, className = 'cluster', style }: { actions: Action[]; className?: string; style?: CSSProperties }) {
  if (!actions.length) return null;
  return <div className={className} style={style}>{actions.map((a, i) => <ActionButton key={`${a.label}-${i}`} a={a} />)}</div>;
}
