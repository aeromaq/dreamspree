import type { CSSProperties } from 'react';
import type { ImageRef } from '@/types';

const UNSPLASH = 'https://images.unsplash.com/photo-';

/** Unsplash CDN URL for a photo ID at the given crop size. */
export function img(id: string, w = 1200, h = Math.round(w * 0.7), q = 70): string {
  return `${UNSPLASH}${id}?w=${w}&h=${h}&fit=crop&q=${q}&auto=format`;
}

export interface ImgAttrs {
  src: string;
  srcSet?: string;
  sizes?: string;
  style?: CSSProperties;
}

/**
 * <img> attributes for a CMS photo or a built-in Unsplash id, displayed about `w` CSS
 * pixels wide. CMS photos come in several widths; the browser picks one with srcset
 * (and the focal point set in the CMS keeps the subject in view when CSS crops it).
 */
export function imgAttrs(ref: ImageRef, w: number, h: number, q?: number): ImgAttrs {
  if (typeof ref === 'string') return { src: img(ref, w, h, q) };
  const sizes = [...ref.srcSet].sort((a, b) => a.width - b.width);
  const fit = sizes.find(s => s.width >= w) || sizes[sizes.length - 1];
  return {
    src: fit?.src || ref.src,
    srcSet: sizes.length > 1 ? sizes.map(s => `${s.src} ${s.width}w`).join(', ') : undefined,
    sizes: sizes.length > 1 ? `(max-width: 640px) 100vw, ${w}px` : undefined,
    style: ref.focus ? { objectPosition: `${ref.focus.x}% ${ref.focus.y}%` } : undefined,
  };
}

/** The photo's own description, if it has one (CMS photos carry their alt text). */
export const altOf = (ref: ImageRef | null | undefined) => (ref && typeof ref !== 'string' ? ref.alt : '');

/** True when there is a photo to show. */
export const hasImage = (ref: ImageRef | null | undefined): ref is ImageRef => !!ref && (typeof ref === 'string' || !!ref.src);

/** A stable React key for a photo. */
export const imageKey = (ref: ImageRef) => (typeof ref === 'string' ? ref : ref.src.split('?')[0]);
