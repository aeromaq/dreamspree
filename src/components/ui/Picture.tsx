'use client';
/* Remote photo with a fade-in once loaded and a branded fallback box if it fails.
   Images are plain <img> tags (not next/image) so the existing CSS crops keep
   working exactly; the Unsplash CDN already serves sized, compressed files. */
import { useCallback, useState } from 'react';
import { img } from '@/lib/images';
import { Icon } from './Icon';

interface Props {
  id: string;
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

export function Picture({ id, alt, w = 800, h, q, eager, label, className, fetchPriority, noFade }: Props) {
  const height = h ?? Math.round(w * 0.75);
  const [state, setState] = useState<'loading' | 'loaded' | 'failed'>(noFade ? 'loaded' : 'loading');
  // An image can finish loading before hydration; check once it is attached
  const ref = useCallback((el: HTMLImageElement | null) => {
    if (!el || !el.complete) return;
    setState(el.naturalWidth ? 'loaded' : 'failed');
  }, []);

  if (state === 'failed') {
    return (
      <div className="img-fallback" role="img" aria-label={alt || 'Image unavailable'}>
        <div><Icon name="image" /><span>{label || alt || 'Image'}</span></div>
      </div>
    );
  }
  const cls = [state === 'loading' ? 'is-loading' : noFade ? '' : 'is-loaded', className].filter(Boolean).join(' ');
  return (
    // eslint-disable-next-line @next/next/no-img-element -- CSS-driven crops; Unsplash serves resized images
    <img ref={ref} src={img(id, w, height, q)} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async"
      className={cls || undefined} width={w} height={height} fetchPriority={fetchPriority}
      onLoad={() => setState('loaded')} onError={() => setState('failed')} />
  );
}
