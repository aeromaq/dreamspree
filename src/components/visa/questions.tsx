/* The application questions and their answers, shared by the online application
   (ApplicationWizard) and the page where applicants view and change what they sent
   (MyApplication). The API applies the same rules again. */
import { Field } from '@/components/forms/Field';
import { fmtDate } from '@/lib/format';
import { checkValue } from '@/lib/validation';
import type { FormQuestion, VisaCategory } from '@/types';
import { detailLines } from './Requirements';

export type Answer = string | string[];

/** A document the applicant can upload, from the service page's checklist. */
export interface Doc { key: string; label: string; details: string[]; group: string; required: boolean; conditional: boolean; max: number }

export const OTHER: Doc = { key: 'other', label: 'Other supporting documents', details: ['Anything else you would like us to see.'], group: 'Anything else', required: false, conditional: false, max: 5 };

/** Shown for questions left blank; the team sees the same. */
export const NOT_APPLICABLE = 'N/A';

export const documentsFor = (requirements: VisaCategory[]): Doc[] => [
  ...requirements.flatMap(c => c.items.filter(i => i.upload).map(i => ({
    key: i.id, label: i.label, details: detailLines(i.why).slice(0, 3), group: c.name,
    required: i.upload === 'required' && i.showWhen === 'always', conditional: i.showWhen !== 'always', max: 3,
  }))),
  OTHER,
];

export const isEmpty = (v: Answer | undefined) => (Array.isArray(v) ? v.length === 0 : !String(v ?? '').trim());
export const fmtSize = (n: number) => (n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

/** Same rule as the API: a question with "show if" only counts when the earlier answer matches. */
export function visible(q: FormQuestion, answers: Record<string, Answer>) {
  if (!q.showIf) return true;
  const given = answers[q.showIf.key];
  const want = q.showIf.value.trim().toLowerCase();
  return Array.isArray(given) ? given.some(v => v.trim().toLowerCase() === want) : String(given ?? '').trim().toLowerCase() === want;
}

export function checkAnswer(q: FormQuestion, v: Answer | undefined): string {
  if (isEmpty(v)) return q.required ? 'This question needs an answer.' : '';
  if (Array.isArray(v)) return '';
  const s = v!.trim();
  if (q.kind === 'email') return checkValue(s, { email: true });
  if (q.kind === 'phone') return checkValue(s, { tel: true });
  if (q.kind === 'number' && !/^-?\d+(\.\d+)?$/.test(s)) return 'Enter a number.';
  if (q.kind === 'date' && !/^\d{4}-\d{2}-\d{2}$/.test(s)) return 'Enter a valid date.';
  if (s.length > (q.kind === 'textarea' ? 3000 : 300)) return 'This answer is too long.';
  return '';
}

/** An answer as read back: lists joined, dates in words, "N/A" when left blank. */
export function answerText(q: FormQuestion, v: Answer | undefined) {
  if (isEmpty(v)) return NOT_APPLICABLE;
  return Array.isArray(v) ? v.join(', ') : q.kind === 'date' ? fmtDate(v!) : v!;
}

export function ReviewRow({ q, v }: { q: FormQuestion; v: Answer | undefined }) {
  const blank = isEmpty(v);
  return <><dt>{q.label}</dt><dd className={blank ? 'is-blank' : undefined}>{answerText(q, v)}</dd></>;
}

export function Question({ q, value, error, onChange }: { q: FormQuestion; value: Answer | undefined; error: string; onChange: (v: Answer) => void }) {
  const id = `q-${q.key}`;
  const label = <>{q.label}{q.required ? null : <span className="field__optional"> (optional)</span>}</>;
  const str = Array.isArray(value) ? '' : value ?? '';
  const invalid = error ? true : undefined;

  if (q.kind === 'radio' || q.kind === 'yesno') {
    return (
      <Field label={label} error={error} help={q.help || undefined} full={q.full || q.options.length > 3}>
        <div className="choice-pills" role="radiogroup" aria-label={q.label} data-q={q.key}>
          {q.options.map(o => (
            <label key={o} className="choice-pill">
              <input type="radio" name={id} value={o} checked={str === o} onChange={() => onChange(o)} />
              <span>{o}</span>
            </label>
          ))}
        </div>
      </Field>
    );
  }
  if (q.kind === 'checkboxes') {
    const list = Array.isArray(value) ? value : [];
    return (
      <Field label={label} error={error} help={q.help || 'Choose all that apply.'} full>
        <div className="choice-pills" role="group" aria-label={q.label} data-q={q.key}>
          {q.options.map(o => (
            <label key={o} className="choice-pill">
              <input type="checkbox" checked={list.includes(o)} onChange={e => onChange(e.target.checked ? [...list, o] : list.filter(x => x !== o))} />
              <span>{o}</span>
            </label>
          ))}
        </div>
      </Field>
    );
  }
  if (q.kind === 'select') {
    return (
      <Field id={id} label={label} error={error} help={q.help || undefined} full={q.full}>
        <select className="select" id={id} value={str} onChange={e => onChange(e.target.value)} aria-invalid={invalid}>
          <option value="">Choose…</option>
          {q.options.map(o => <option key={o}>{o}</option>)}
        </select>
      </Field>
    );
  }
  if (q.kind === 'textarea') {
    return (
      <Field id={id} label={label} error={error} help={q.help || undefined} full>
        <textarea className="textarea" id={id} value={str} maxLength={3000} rows={4} onChange={e => onChange(e.target.value)} aria-invalid={invalid} />
      </Field>
    );
  }
  const type = q.kind === 'email' ? 'email' : q.kind === 'phone' ? 'tel' : q.kind === 'date' ? 'date' : 'text';
  return (
    <Field id={id} label={label} error={error} help={q.help || undefined} full={q.full}>
      <input className="input" id={id} type={type} value={str} maxLength={300} onChange={e => onChange(e.target.value)} aria-invalid={invalid}
        inputMode={q.kind === 'number' ? 'decimal' : undefined} autoComplete="off" />
    </Field>
  );
}
