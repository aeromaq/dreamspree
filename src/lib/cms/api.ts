/* Server-side reads from the Wagtail CMS API (the dreamspree-api project).
   Responses are cached and refreshed in the background every REVALIDATE seconds,
   so published changes appear within about a minute. If the API cannot be reached
   during a refresh, visitors keep getting the last good version. */
import type { ApiPage, ApiPageList } from './types';

export const CMS_API_URL = (process.env.CMS_API_URL || 'https://api-three-delta-79.vercel.app').replace(/\/+$/, '');

/* A staging API on a protected Vercel preview needs its protection-bypass secret.
   Server-side only: the value never reaches the browser. Unset in production. */
const HEADERS: Record<string, string> = { Accept: 'application/json' };
if (process.env.CMS_API_BYPASS) HEADERS['x-vercel-protection-bypass'] = process.env.CMS_API_BYPASS;
/** Seconds before cached CMS content is refreshed. */
export const REVALIDATE = 60;
export const CMS_TAG = 'cms';

export class CmsNotFound extends Error {}

export async function cmsGet<T>(path: string): Promise<T> {
  const res = await fetch(`${CMS_API_URL}${path}`, {
    headers: HEADERS,
    next: { revalidate: REVALIDATE, tags: [CMS_TAG] },
    signal: AbortSignal.timeout(20_000),
  });
  if (res.status === 404) throw new CmsNotFound(path);
  if (!res.ok) throw new Error(`CMS request failed: ${path} (${res.status})`);
  return res.json() as Promise<T>;
}

/** Every live page of a type, with all of its fields (the API returns at most 20 per request). */
export async function cmsPages<T extends ApiPage>(type: string, order?: string): Promise<T[]> {
  const out: T[] = [];
  for (let offset = 0; ; offset += 20) {
    const qs = new URLSearchParams({ type, fields: '*', limit: '20', offset: String(offset) });
    if (order) qs.set('order', order);
    const page = await cmsGet<ApiPageList<T>>(`/api/v1/cms/pages/?${qs}`);
    out.push(...page.items);
    if (!page.items.length || out.length >= page.meta.total_count) return out;
  }
}

/** The page published at a website path such as "/about", or null when there is none. */
export async function cmsPageAt<T extends ApiPage>(path: string): Promise<T | null> {
  const htmlPath = path.endsWith('/') ? path : `${path}/`;
  try {
    return await cmsGet<T>(`/api/v1/cms/pages/find/?html_path=${encodeURIComponent(htmlPath)}`);
  } catch (e) {
    if (e instanceof CmsNotFound) return null;
    throw e;
  }
}

/** A page as it is being edited in the admin (Preview button). Never cached; null when the link is invalid or expired. */
export async function cmsPreview<T extends ApiPage>(contentType: string, token: string): Promise<T | null> {
  const qs = new URLSearchParams({ content_type: contentType, token, fields: '*' });
  const res = await fetch(`${CMS_API_URL}/api/v1/cms/page_preview/?${qs}`, {
    headers: HEADERS,
    cache: 'no-store',
    signal: AbortSignal.timeout(20_000),
  });
  if (res.status === 404 || res.status === 400) return null;
  if (!res.ok) throw new Error(`CMS preview request failed (${res.status})`);
  return res.json() as Promise<T>;
}

/** Asks the CMS whether a refresh request (sent by the CMS after a publish) is genuine. */
export async function cmsRefreshIsGenuine(token: string): Promise<boolean> {
  const res = await fetch(`${CMS_API_URL}/api/v1/content/refresh-check/?${new URLSearchParams({ token })}`, {
    headers: HEADERS,
    cache: 'no-store',
    signal: AbortSignal.timeout(10_000),
  });
  return res.ok;
}
