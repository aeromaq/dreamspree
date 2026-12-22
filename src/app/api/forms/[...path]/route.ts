/* Relays the website's forms to a password-protected staging API, adding the
   protection-bypass secret on the server so it never reaches the browser.
   Only active when NEXT_PUBLIC_FORMS_PROXY=1 and CMS_API_BYPASS are both set
   (the staging preview). In production the browser calls the API directly. */
import { CMS_API_URL } from '@/lib/cms/api';

export const dynamic = 'force-dynamic';

const ALLOWED = [
  /^forms\/(enquiry|quotation)\/$/,
  /^applications\/$/,
  /^applications\/uploads\/$/,
  /^applications\/uploads\/[0-9a-f-]{36}\/$/,
  /^applications\/access\/(verify\/)?$/,
  /^applications\/mine\/(sign-out\/)?$/,
];
const MAX_BYTES = 4.4 * 1024 * 1024;

async function relay(req: Request, path: string[]) {
  const secret = process.env.CMS_API_BYPASS;
  if (process.env.NEXT_PUBLIC_FORMS_PROXY !== '1' || !secret) return new Response(null, { status: 404 });
  const sub = `${path.join('/')}/`;
  if (!ALLOWED.some(re => re.test(sub))) return new Response(null, { status: 404 });

  const headers: Record<string, string> = { Accept: 'application/json', 'x-vercel-protection-bypass': secret };
  for (const name of ['content-type', 'x-upload-token', 'x-application-token']) {
    const v = req.headers.get(name);
    if (v) headers[name] = v;
  }
  const body = req.method === 'POST' || req.method === 'PATCH' ? await req.arrayBuffer() : undefined;
  if (body && body.byteLength > MAX_BYTES) {
    return Response.json({ file: ['This file is too large. Please upload one under 4 MB.'] }, { status: 413 });
  }
  let res: Response;
  try {
    res = await fetch(`${CMS_API_URL}/api/v1/${sub}`, { method: req.method, headers, body, cache: 'no-store', signal: AbortSignal.timeout(25_000) });
  } catch {
    return Response.json({ detail: 'We could not reach our server. Please try again.' }, { status: 502 });
  }
  const out = new Headers({ 'Cache-Control': 'no-store' });
  const type = res.headers.get('content-type');
  if (type) out.set('Content-Type', type);
  return new Response(res.status === 204 ? null : await res.arrayBuffer(), { status: res.status, headers: out });
}

type Ctx = { params: Promise<{ path: string[] }> };
export async function POST(req: Request, { params }: Ctx) { return relay(req, (await params).path); }
export async function DELETE(req: Request, { params }: Ctx) { return relay(req, (await params).path); }
export async function PATCH(req: Request, { params }: Ctx) { return relay(req, (await params).path); }
export async function GET(req: Request, { params }: Ctx) { return relay(req, (await params).path); }
