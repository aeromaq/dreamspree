'use client';
/* Remote photo with a fade-in once loaded and a branded fallback box if it fails.
   Images are plain <img> tags (not next/image) so the existing CSS crops keep
   working exactly; CMS photos are already resized to WebP at several widths. */
import { useCallback, useRef, useState } from 'react';
import { hasImage, imageKey, imgAttrs } from '@/lib/images';
import type { ImageRef } from '@/types';
import { Icon } from './Icon';

interface Props {
  /** A CMS photo, or an Unsplash photo id. */
  id: ImageRef | null | undefined;
  alt: string;
  w?: number;
  h?: number;
  q?: number;
  eager?: boolean;
  /** Label in the fallback box when the photo cannot load. */
  label?: string;
  className?: string;
  fetchPriority?: 'high' | 'low' | 'auto';
  /** Skip the fade-in (e.g. above-the-fold heroes). */
  noFade?: boolean;
}

/** A new photo starts fresh, even if the previous one in the same spot failed to load. */
export function Picture(props: Props) {
  const key = hasImage(props.id) ? imageKey(props.id) : '';
  return <PictureImg key={key} {...props} />;
}

function PictureImg({ id, alt, w = 800, h, q, eager, label, className, fetchPriority, noFade }: Props) {
  const height = h ?? Math.round(w * 0.75);
  const [state, setState] = useState<'loading' | 'loaded' | 'failed'>(noFade ? 'loaded' : 'loading');
  /* Ask the browser for the photo once more before giving up. An empty "finished" image is
     not always broken: when the page is drawn in a hidden or resized frame (the admin's
     preview loads in a 0x0 frame, then shows it), the browser swaps to a bigger size and
     reports the image as done-but-empty in between. Setting the sources again makes it
     fetch the right size (from cache when it has it) and fire load or error. */
  const retried = useRef(false);
  const retry = useCallback((el: HTMLImageElement) => {
    if (retried.current) return false;
    retried.current = true;
    const { srcset, src } = el;
    if (srcset) el.srcset = srcset;
    el.src = src;
    return true;
  }, []);
  // An image can finish loading before hydration; check once it is attached
  const ref = useCallback((el: HTMLImageElement | null) => {
    if (!el || !el.complete) return;
    if (el.naturalWidth) setState('loaded');
    else if (!retry(el)) setState('failed');
  }, [retry]);

  if (state === 'failed' || !hasImage(id)) {
    return (
      <div className="img-fallback" role="img" aria-label={alt || 'Image unavailable'}>
        <div><Icon name="image" /><span>{label || alt || 'Image'}</span></div>
      </div>
    );
  }
  const cls = [state === 'loading' ? 'is-loading' : noFade ? '' : 'is-loaded', className].filter(Boolean).join(' ');
  const attrs = imgAttrs(id, w, height, q);
  return (
    // eslint-disable-next-line @next/next/no-img-element -- CSS-driven crops; photos are served pre-sized
    <img ref={ref} {...attrs} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async"
      className={cls || undefined} width={w} height={height} fetchPriority={fetchPriority}
      onLoad={() => setState('loaded')} onError={e => { if (!retry(e.currentTarget)) setState('failed'); }} />
  );
}
