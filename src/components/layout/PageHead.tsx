import Link from 'next/link';
import type { ReactNode } from 'react';

/** Inner-page header: breadcrumbs, title, lede and optional actions. */
export function PageHead({ crumbs, title, lede, actions, media, extra, className = '' }: {
  crumbs: { label: string; href?: string }[];
  title: ReactNode;
  lede?: ReactNode;
  actions?: ReactNode;
  /** Background image for the page-head--image variant. */
  media?: ReactNode;
  /** Raw content after the text column (e.g. the cart's checkout steps). */
  extra?: ReactNode;
  className?: string;
}) {
  return (
    <section className={`page-head ${className}`} aria-labelledby="page-title">
      {media ? <div className="page-head__media">{media}</div> : null}
      <div className="container page-head__inner">
        <div>
          <ol className="breadcrumbs" aria-label="Breadcrumb">
            {crumbs.map(c => <li key={c.label} aria-current={c.href ? undefined : 'page'}>{c.href ? <Link href={c.href}>{c.label}</Link> : c.label}</li>)}
          </ol>
          <h1 className="display" id="page-title">{title}</h1>
          {lede ? <p className="lede">{lede}</p> : null}
        </div>
        {actions ? <div className="page-head__actions">{actions}</div> : null}
        {extra}
      </div>
    </section>
  );
}
