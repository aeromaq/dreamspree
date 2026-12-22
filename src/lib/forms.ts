/* Sends the website's forms to the API, which emails them to the consultant team
   (and a receipt to the customer). Nothing is stored on the website. */

/** The API's public address (the browser calls it directly). */
export const PUBLIC_API_URL = (process.env.NEXT_PUBLIC_CMS_API_URL || 'https://api-three-delta-79.vercel.app').replace(/\/+$/, '');
/** Where forms are sent. On the staging preview the API is password-protected, so forms go
    through this website's own relay (src/app/api/forms) instead; see NEXT_PUBLIC_FORMS_PROXY. */
const PROXIED = process.env.NEXT_PUBLIC_FORMS_PROXY === '1';
const FORMS_API = PROXIED ? '/api/forms' : `${PUBLIC_API_URL}/api/v1`;
/** Address of a form endpoint, e.g. formsUrl('applications/'). The staging relay takes it
    without the trailing slash (the website would otherwise redirect, sending uploads twice). */
export const formsUrl = (path: string) => `${FORMS_API}/${PROXIED ? path.replace(/\/$/, '') : path}`;

export type FormResult =
  | { ok: true; reference: string; confirmationSent: boolean }
  | { ok: false; message: string };

const FALLBACK = 'We could not send your request just now. Please try again, or contact us by phone or email.';

/** The first problem the API found, in words a visitor understands. */
export function firstProblem(body: unknown): string {
  if (!body || typeof body !== 'object') return '';
  for (const value of Object.values(body as Record<string, unknown>)) {
    if (typeof value === 'string') return value;
    if (Array.isArray(value)) {
      const first = value.find(v => typeof v === 'string') ?? firstProblem(value[0]);
      if (first) return String(first);
    } else if (value && typeof value === 'object') {
      const nested = firstProblem(value);
      if (nested) return nested;
    }
  }
  return '';
}

export async function sendForm(kind: 'enquiry' | 'quotation', body: Record<string, unknown>): Promise<FormResult> {
  let res: Response;
  try {
    res = await fetch(formsUrl(`forms/${kind}/`), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ ...body, page: window.location.origin + window.location.pathname }),
    });
  } catch {
    return { ok: false, message: 'We could not reach our server. Check your connection and try again, or contact us by phone or email.' };
  }
  const data: unknown = await res.json().catch(() => null);
  if (res.ok && data && typeof data === 'object' && 'reference' in data) {
    const d = data as { reference: string; confirmation_sent?: boolean };
    return { ok: true, reference: d.reference, confirmationSent: !!d.confirmation_sent };
  }
  if (res.status === 429) return { ok: false, message: 'You have sent several requests in a short time. Please wait a while and try again, or contact us by phone or email.' };
  if (res.status === 400) {
    const problem = firstProblem(data);
    return { ok: false, message: problem ? `Please check your details: ${problem}` : 'Please check your details and try again.' };
  }
  const detail = data && typeof data === 'object' && 'detail' in data ? String((data as { detail: unknown }).detail) : '';
  return { ok: false, message: detail || FALLBACK };
}
