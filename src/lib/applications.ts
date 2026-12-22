/* Online visa and passport applications: document scans are uploaded one by one
   as the applicant adds them, then the application is sent with their ids.
   The API checks everything again and stores the answers and scans encrypted. */
import type { ApplicationForm, VisaCategory } from '@/types';
import { toApplicationForm, toRequirements } from './cms/map';
import type { ApiApplicationForm, ApiVisaCategory } from './cms/types';
import { firstProblem, formsUrl } from './forms';

export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
export const ACCEPT = 'application/pdf,image/jpeg,image/png';

export interface UploadedDoc { id: string; token: string; name: string; size: number; type: 'pdf' | 'image' }

export type UploadResult = { ok: true; doc: UploadedDoc } | { ok: false; message: string };

const NETWORK = 'We could not reach our server. Check your connection and try again.';

/** Photos from phones are often large: send them at a size the team can still read easily. */
async function shrink(file: File): Promise<Blob> {
  if (!/^image\/(jpeg|png)$/.test(file.type) || file.size < 1.5 * 1024 * 1024) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 2400 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>(r => canvas.toBlob(r, 'image/jpeg', 0.85));
    return blob && blob.size < file.size ? blob : file;
  } catch {
    return file;
  }
}

export function checkFile(file: File): string {
  if (!/\.(pdf|jpe?g|png)$/i.test(file.name) && !/^(application\/pdf|image\/(jpeg|png))$/.test(file.type)) {
    return 'Upload a PDF, JPG or PNG file.';
  }
  if (!file.size) return 'This file is empty.';
  return '';
}

export async function uploadDocument(
  service: number, document: string, file: File, onProgress: (pct: number) => void,
): Promise<UploadResult> {
  const problem = checkFile(file);
  if (problem) return { ok: false, message: problem };
  const blob = await shrink(file);
  if (blob.size > MAX_UPLOAD_BYTES) {
    return { ok: false, message: 'This file is larger than 4 MB. Please upload a smaller scan, or a photo of the page.' };
  }
  const name = blob === file ? file.name : file.name.replace(/\.[^.]+$/, '') + '.jpg';
  const data = new FormData();
  data.append('service', String(service));
  data.append('document', document);
  data.append('file', blob, name);

  return new Promise(resolve => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', formsUrl('applications/uploads/'));
    xhr.setRequestHeader('Accept', 'application/json');
    xhr.upload.onprogress = e => { if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100)); };
    xhr.onerror = () => resolve({ ok: false, message: NETWORK });
    xhr.ontimeout = () => resolve({ ok: false, message: NETWORK });
    xhr.timeout = 60_000;
    xhr.onload = () => {
      let body: unknown = null;
      try { body = JSON.parse(xhr.responseText); } catch { /* not JSON */ }
      if (xhr.status === 201 && body && typeof body === 'object' && 'id' in body) {
        resolve({ ok: true, doc: body as UploadedDoc });
      } else if (xhr.status === 429) {
        resolve({ ok: false, message: 'You have uploaded many files in a short time. Please wait a while and try again.' });
      } else if (xhr.status === 413) {
        resolve({ ok: false, message: 'This file is too large. Please upload one under 4 MB.' });
      } else {
        resolve({ ok: false, message: firstProblem(body) || 'This file could not be uploaded. Please try again.' });
      }
    };
    xhr.send(data);
  });
}

export async function removeDocument(doc: UploadedDoc) {
  try {
    await fetch(formsUrl(`applications/uploads/${doc.id}/`), { method: 'DELETE', headers: { 'X-Upload-Token': doc.token } });
  } catch { /* it expires on its own after a day */ }
}

export type SubmitResult =
  | { ok: true; reference: string; confirmationSent: boolean }
  | { ok: false; message: string; answers?: Record<string, string> };

export async function submitApplication(body: Record<string, unknown>): Promise<SubmitResult> {
  let res: Response;
  try {
    res = await fetch(formsUrl('applications/'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    return { ok: false, message: NETWORK };
  }
  const data: unknown = await res.json().catch(() => null);
  if (res.status === 201 && data && typeof data === 'object' && 'reference' in data) {
    const d = data as { reference: string; confirmation_sent?: boolean };
    return { ok: true, reference: d.reference, confirmationSent: !!d.confirmation_sent };
  }
  if (res.status === 429) return { ok: false, message: 'You have sent several requests in a short time. Please wait a while and try again.' };
  if (res.status === 400 && data && typeof data === 'object') {
    const d = data as Record<string, unknown>;
    if (d.answers && typeof d.answers === 'object') {
      return { ok: false, message: 'Some answers need another look.', answers: d.answers as Record<string, string> };
    }
    return { ok: false, message: firstProblem(d) || 'Please check your details and try again.' };
  }
  const detail = data && typeof data === 'object' && 'detail' in data ? String((data as { detail: unknown }).detail) : '';
  return { ok: false, message: detail || 'We could not send your application just now. Please try again, or contact us by phone or email.' };
}

/* Viewing and changing a sent application -------------------------------------------------
   The applicant signs in with their reference and a one-time code emailed to the address
   they applied with. The API then gives a short-lived sign-in token, kept in this browser
   tab only and sent in a header (never in the address). Completed or cancelled
   applications are closed: the API refuses them and we show that instead. */

export interface MyFile { id: string; document: string; label: string; name: string; size: number; type: 'pdf' | 'image' }

export interface MyApplication {
  reference: string;
  kind: 'visa' | 'passport';
  service: { id: number | null; name: string; path: string };
  status: string;
  statusLabel: string;
  submittedAt: string;
  updatedAt: string;
  contact: { name: string; email: string; phone: string; contact: string; travelDate: string };
  answers: Record<string, string | string[]>;
  form: ApplicationForm | null;
  requirements: VisaCategory[];
  files: MyFile[];
  editable: boolean;
  sessionExpiresAt: string;
}

export interface Session { token: string; reference: string; expiresAt: string }

/** Why the API refused: the sign-in ended, or the application is closed. */
export type Refusal = { ok: false; message: string; signedOut?: boolean; closed?: boolean };

const SESSION_KEY = 'dreamspree.my-application';
const TOO_MANY = 'You have tried several times in a short time. Please wait a while and try again.';

export function savedSession(): Session | null {
  try {
    const s = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null') as Session | null;
    return s && s.token && new Date(s.expiresAt).getTime() > Date.now() ? s : null;
  } catch {
    return null;
  }
}
export function keepSession(s: Session | null) {
  try {
    if (s) sessionStorage.setItem(SESSION_KEY, JSON.stringify(s));
    else sessionStorage.removeItem(SESSION_KEY);
  } catch { /* storage off: they sign in again next time */ }
}

async function call(path: string, init: RequestInit, token?: string): Promise<{ res: Response | null; data: unknown }> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (init.body) headers['Content-Type'] = 'application/json';
  if (token) headers['X-Application-Token'] = token;
  try {
    const res = await fetch(formsUrl(path), { ...init, headers, cache: 'no-store' });
    return { res, data: res.status === 204 ? null : await res.json().catch(() => null) };
  } catch {
    return { res: null, data: null };
  }
}

const detailOf = (data: unknown) => (data && typeof data === 'object' && 'detail' in data ? String((data as { detail: unknown }).detail) : '');

function refusal(res: Response | null, data: unknown, fallback: string): Refusal {
  if (!res) return { ok: false, message: NETWORK };
  const d = (data && typeof data === 'object' ? data : {}) as Record<string, unknown>;
  if (res.status === 401) return { ok: false, signedOut: true, message: detailOf(d) || 'For your privacy you were signed out. Please sign in again.' };
  if (res.status === 403 && d.closed) return { ok: false, closed: true, message: detailOf(d) };
  if (res.status === 429) return { ok: false, message: TOO_MANY };
  return { ok: false, message: detailOf(d) || firstProblem(d) || fallback };
}

function toMine(d: Record<string, unknown>): MyApplication {
  const c = (d.contact || {}) as Record<string, string | null>;
  const service = (d.service || {}) as { id: number | null; name: string; path: string };
  return {
    reference: String(d.reference), kind: d.kind === 'passport' ? 'passport' : 'visa',
    service: { id: service.id ?? null, name: service.name || '', path: service.path || '' },
    status: String(d.status || ''), statusLabel: String(d.status_label || ''),
    submittedAt: String(d.submitted_at || ''), updatedAt: String(d.updated_at || ''),
    contact: { name: c.name || '', email: c.email || '', phone: c.phone || '', contact: c.contact || '', travelDate: c.travel_date || '' },
    answers: (d.answers || {}) as Record<string, string | string[]>,
    form: d.form ? toApplicationForm(d.form as ApiApplicationForm) : null,
    requirements: toRequirements((d.requirements || []) as ApiVisaCategory[]),
    files: (d.files || []) as MyFile[],
    editable: !!d.editable, sessionExpiresAt: String(d.session_expires_at || ''),
  };
}

/** Emails a sign-in code when the reference and email match. The answer is the same either way. */
export async function requestCode(reference: string, email: string): Promise<{ ok: true; message: string } | Refusal> {
  const { res, data } = await call('applications/access/', { method: 'POST', body: JSON.stringify({ reference, email }) });
  if (res && res.status === 202) return { ok: true, message: detailOf(data) };
  return refusal(res, data, 'We could not send a code just now. Please try again, or contact us by phone or email.');
}

export async function verifyCode(reference: string, code: string): Promise<{ ok: true; session: Session } | Refusal> {
  const { res, data } = await call('applications/access/verify/', { method: 'POST', body: JSON.stringify({ reference, code }) });
  if (res && res.ok && data && typeof data === 'object' && 'token' in data) {
    const d = data as { token: string; reference: string; expires_at: string };
    return { ok: true, session: { token: d.token, reference: d.reference, expiresAt: d.expires_at } };
  }
  return refusal(res, data, 'That code did not work. Please check it and try again.');
}

export async function getMine(token: string): Promise<{ ok: true; app: MyApplication } | Refusal> {
  const { res, data } = await call('applications/mine/', { method: 'GET' }, token);
  if (res && res.ok && data && typeof data === 'object') return { ok: true, app: toMine(data as Record<string, unknown>) };
  return refusal(res, data, 'We could not open your application just now. Please try again.');
}

export interface Changes {
  name: string; phone: string; contact: string; travel_date: string | null;
  answers: Record<string, string | string[]>;
  add_files: { id: string; token: string }[];
  remove_files: string[];
}

export type SaveResult =
  | { ok: true; saved: boolean; app: MyApplication }
  | (Refusal & { answers?: Record<string, string>; fields?: Record<string, string> });

export async function saveMine(token: string, changes: Changes): Promise<SaveResult> {
  const { res, data } = await call('applications/mine/', { method: 'PATCH', body: JSON.stringify(changes) }, token);
  if (res && res.ok && data && typeof data === 'object') {
    const d = data as { saved: boolean; application: Record<string, unknown> };
    return { ok: true, saved: !!d.saved, app: toMine(d.application) };
  }
  if (res && res.status === 400 && data && typeof data === 'object') {
    const d = data as Record<string, unknown>;
    const fields = Object.fromEntries(['name', 'phone', 'contact', 'travel_date'].filter(k => d[k]).map(k => [k, firstProblem({ k: d[k] })]));
    if (d.answers && typeof d.answers === 'object') {
      return { ok: false, message: 'Some answers need another look.', answers: d.answers as Record<string, string>, fields };
    }
    return { ok: false, message: firstProblem(d) || 'Please check your changes and try again.', fields };
  }
  return refusal(res, data, 'We could not save your changes just now. Please try again.');
}

export async function signOut(token: string) {
  await call('applications/mine/sign-out/', { method: 'POST' }, token);
}
