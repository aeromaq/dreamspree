import { revalidateTag } from 'next/cache';
import { CMS_TAG, cmsRefreshIsGenuine } from '@/lib/cms/api';

/* The CMS calls this right after something is published, so the website shows it on
   the next visit instead of at the hourly refresh. The request carries a short-lived token
   that only the CMS can make; it is checked with the CMS before anything is refreshed. */
export async function POST(request: Request) {
  let token = '';
  try {
    token = String((await request.json())?.token || '');
  } catch {
    // not JSON
  }
  if (!token || !(await cmsRefreshIsGenuine(token))) {
    return Response.json({ refreshed: false }, { status: 403 });
  }
  // Nothing old is served after this: the next visitor gets freshly loaded content
  revalidateTag(CMS_TAG, { expire: 0 });
  return Response.json({ refreshed: true });
}
