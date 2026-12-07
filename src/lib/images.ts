const UNSPLASH = 'https://images.unsplash.com/photo-';

/** Unsplash CDN URL for a photo ID at the given crop size. */
export function img(id: string, w = 1200, h = Math.round(w * 0.7), q = 70): string {
  return `${UNSPLASH}${id}?w=${w}&h=${h}&fit=crop&q=${q}&auto=format`;
}
