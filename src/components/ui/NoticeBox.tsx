import type { CSSProperties } from 'react';
import { Icon } from './Icon';

/** Information or warning box ("notice" in the CMS). */
export function NoticeBox({ tone = 'info', title, text, style, reveal }: {
  tone?: 'info' | 'warn';
  title?: string;
  text: string;
  style?: CSSProperties;
  /** Fade in on scroll, like other page sections. */
  reveal?: boolean;
}) {
  return (
    <div className={`notice${tone === 'warn' ? ' notice--warn' : ''}`} style={style} data-reveal={reveal ? '' : undefined}>
      <Icon name={tone === 'warn' ? 'alert' : 'info'} />
      <div>{title ? <><strong>{title}</strong> </> : null}{text}</div>
    </div>
  );
}
