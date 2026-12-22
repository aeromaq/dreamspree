/* Online visa and passport applications: document scans are uploaded one by one
   as the applicant adds them, then the application is sent with their ids.
   The API checks everything again and stores the answers and scans encrypted. */
import { FORMS_API, firstProblem } from './forms';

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
    xhr.open('POST', `${FORMS_API}/applications/uploads/`);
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
    await fetch(`${FORMS_API}/applications/uploads/${doc.id}/`, { method: 'DELETE', headers: { 'X-Upload-Token': doc.token } });
  } catch { /* it expires on its own after a day */ }
}

export type SubmitResult =
  | { ok: true; reference: string; confirmationSent: boolean }
  | { ok: false; message: string; answers?: Record<string, string> };

export async function submitApplication(body: Record<string, unknown>): Promise<SubmitResult> {
  let res: Response;
  try {
    res = await fetch(`${FORMS_API}/applications/`, {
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
