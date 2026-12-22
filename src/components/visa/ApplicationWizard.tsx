'use client';
/* The online visa or passport application. The questions come from the CMS
   (Snippets → Application forms); the documents to upload are the ones marked
   for it on the service page. Answers are kept in this browser tab (session
   storage) until they are sent, then cleared. Scans are uploaded as they are
   added and only reach the team when the application is sent. */
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Field } from '@/components/forms/Field';
import { Honeypot } from '@/components/forms/Honeypot';
import { Icon } from '@/components/ui/Icon';
import { CONSENT, CONTACT_CHANNELS } from '@/data/company';
import { ACCEPT, removeDocument, submitApplication, uploadDocument, type UploadedDoc } from '@/lib/applications';
import { todayISO } from '@/lib/dates';
import { fmtDate } from '@/lib/format';
import { motion, motionEnabled } from '@/lib/motion';
import { checkValue } from '@/lib/validation';
import { serviceInSentence } from '@/lib/visa';
import type { FormQuestion, ServiceDetail } from '@/types';
import { detailLines } from './Requirements';

type Answer = string | string[];
type Step = 'details' | 'questions' | 'documents' | 'review';
const STEPS: { id: Step; label: string }[] = [
  { id: 'details', label: 'Your details' },
  { id: 'questions', label: 'Application' },
  { id: 'documents', label: 'Documents' },
  { id: 'review', label: 'Review and send' },
];

interface Contact { name: string; email: string; phone: string; contact: string; travelDate: string }
interface Draft { step: Step; section: number; contact: Contact; answers: Record<string, Answer>; docs: Record<string, UploadedDoc[]> }
interface Doc { key: string; label: string; details: string[]; group: string; required: boolean; conditional: boolean; max: number }

const EMPTY_CONTACT: Contact = { name: '', email: '', phone: '', contact: 'Viber', travelDate: '' };
const OTHER: Doc = { key: 'other', label: 'Other supporting documents', details: ['Anything else you would like us to see.'], group: 'Anything else', required: false, conditional: false, max: 5 };

const isEmpty = (v: Answer | undefined) => (Array.isArray(v) ? v.length === 0 : !String(v ?? '').trim());
const fmtSize = (n: number) => (n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

/** Same rule as the API: a question with "show if" only counts when the earlier answer matches. */
function visible(q: FormQuestion, answers: Record<string, Answer>) {
  if (!q.showIf) return true;
  const given = answers[q.showIf.key];
  const want = q.showIf.value.trim().toLowerCase();
  return Array.isArray(given) ? given.some(v => v.trim().toLowerCase() === want) : String(given ?? '').trim().toLowerCase() === want;
}

function checkAnswer(q: FormQuestion, v: Answer | undefined): string {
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

export function ApplicationWizard({ s, backHref }: { s: ServiceDetail; backHref: string }) {
  const form = s.form!;
  const storeKey = `dreamspree.apply.${s.pageId}`;
  const [step, setStep] = useState<Step>('details');
  const [section, setSection] = useState(0);
  const [contact, setContact] = useState<Contact>(EMPTY_CONTACT);
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [docs, setDocs] = useState<Record<string, UploadedDoc[]>>({});
  const [uploading, setUploading] = useState<Record<string, { name: string; pct: number }>>({});
  const [docErrors, setDocErrors] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [agree, setAgree] = useState(false);
  const [consent, setConsent] = useState(false);
  const [hp, setHp] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');
  const [sent, setSent] = useState<{ reference: string; confirmationSent: boolean; email: string } | null>(null);
  // Saving starts only once the saved draft (if any) is back, so it is never overwritten
  const [restored, setRestored] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  const documents: Doc[] = [
    ...s.requirements.flatMap(c => c.items.filter(i => i.upload).map(i => ({
      key: i.id, label: i.label, details: detailLines(i.why).slice(0, 3), group: c.name,
      required: i.upload === 'required' && i.showWhen === 'always', conditional: i.showWhen !== 'always', max: 3,
    }))),
    OTHER,
  ];

  // Pick up where the applicant left off in this tab
  useEffect(() => {
    try {
      const d = JSON.parse(sessionStorage.getItem(storeKey) || 'null') as Draft | null;
      /* eslint-disable react-hooks/set-state-in-effect -- session storage is browser-only */
      if (d) {
        setStep(d.step); setSection(Math.min(d.section, form.sections.length - 1));
        setContact({ ...EMPTY_CONTACT, ...d.contact }); setAnswers(d.answers || {}); setDocs(d.docs || {});
      }
      /* eslint-enable react-hooks/set-state-in-effect */
    } catch { /* nothing saved */ }
    setRestored(true);
  }, [storeKey, form.sections.length]);

  useEffect(() => {
    if (!restored || sent) return;
    try { sessionStorage.setItem(storeKey, JSON.stringify({ step, section, contact, answers, docs } satisfies Draft)); } catch { /* storage full or off */ }
  }, [restored, storeKey, step, section, contact, answers, docs, sent]);

  const scrollTop = useCallback(() => {
    requestAnimationFrame(() => {
      const el = top.current;
      if (!el) return;
      const y = el.getBoundingClientRect().top + window.scrollY - 96;
      window.scrollTo({ top: Math.max(0, y), behavior: motionEnabled() ? 'smooth' : 'auto' });
      el.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
    });
  }, []);
  const go = (next: Step, sec = 0) => { setStep(next); setSection(sec); setSendError(''); scrollTop(); };

  const focusFirstError = (errs: Record<string, string>, ids: string[]) => {
    const first = ids.find(id => errs[id]);
    if (!first) return;
    requestAnimationFrame(() => {
      const el = document.getElementById(`q-${first}`) || document.querySelector<HTMLElement>(`[data-q="${first}"] input`);
      el?.focus();
      motion.shake(el?.closest('.field'));
    });
  };

  // Step 1: contact details ----------------------------------------------------------
  const setC = (k: keyof Contact, v: string) => { setContact(c => ({ ...c, [k]: v })); setErrors(e => ({ ...e, [k]: '' })); };
  const submitDetails = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {
      name: checkValue(contact.name, { required: true, minLen: 2 }),
      email: checkValue(contact.email, { required: true, email: true }),
      phone: checkValue(contact.phone, { required: true, tel: true }),
    };
    setErrors(errs);
    if (Object.values(errs).some(Boolean)) { focusFirstError(errs, ['name', 'email', 'phone']); return; }
    go('questions', 0);
  };

  // Step 2: the CMS questions, one section at a time ---------------------------------
  const sec = form.sections[section];
  const setA = (k: string, v: Answer) => { setAnswers(a => ({ ...a, [k]: v })); setErrors(e => (e[k] ? { ...e, [k]: '' } : e)); };
  const checkSection = (i: number) => {
    const errs: Record<string, string> = {};
    form.sections[i].questions.forEach(q => { if (visible(q, answers)) { const m = checkAnswer(q, answers[q.key]); if (m) errs[q.key] = m; } });
    return errs;
  };
  const submitSection = (e: FormEvent) => {
    e.preventDefault();
    const errs = checkSection(section);
    setErrors(errs);
    if (Object.keys(errs).length) { focusFirstError(errs, sec.questions.map(q => q.key)); return; }
    if (section < form.sections.length - 1) { setSection(section + 1); scrollTop(); } else go('documents');
  };

  // Step 3: documents ------------------------------------------------------------------
  const addFiles = async (doc: Doc, files: FileList | null) => {
    if (!files?.length) return;
    const room = doc.max - (docs[doc.key]?.length || 0);
    const list = [...files].slice(0, Math.max(0, room));
    setDocErrors(d => ({ ...d, [doc.key]: room <= 0 ? `You can add up to ${doc.max} files here.` : '' }));
    for (const file of list) {
      setUploading(u => ({ ...u, [doc.key]: { name: file.name, pct: 0 } }));
      const res = await uploadDocument(s.pageId, doc.key, file, pct => setUploading(u => ({ ...u, [doc.key]: { name: file.name, pct } })));
      setUploading(u => { const n = { ...u }; delete n[doc.key]; return n; });
      if (res.ok) setDocs(d => ({ ...d, [doc.key]: [...(d[doc.key] || []), res.doc] }));
      else setDocErrors(d => ({ ...d, [doc.key]: res.message }));
    }
  };
  const removeFile = (key: string, f: UploadedDoc) => {
    setDocs(d => ({ ...d, [key]: (d[key] || []).filter(x => x.id !== f.id) }));
    void removeDocument(f);
  };
  const missingDocs = documents.filter(d => d.required && !(docs[d.key]?.length));
  const busy = Object.keys(uploading).length > 0;
  const submitDocuments = (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (missingDocs.length) {
      setDocErrors(d => ({ ...d, ...Object.fromEntries(missingDocs.map(m => [m.key, 'Please upload this document.'])) }));
      requestAnimationFrame(() => document.getElementById(`doc-${missingDocs[0].key}`)?.scrollIntoView({ block: 'center', behavior: motionEnabled() ? 'smooth' : 'auto' }));
      return;
    }
    go('review');
  };

  // Step 4: review and send ------------------------------------------------------------
  const send = async (e: FormEvent) => {
    e.preventDefault();
    if (!agree || !consent) { setSendError('Please tick both boxes to confirm before sending.'); return; }
    // Everything once more, in case the draft came back from an earlier visit
    for (let i = 0; i < form.sections.length; i++) {
      const errs = checkSection(i);
      if (Object.keys(errs).length) { setErrors(errs); go('questions', i); focusFirstError(errs, form.sections[i].questions.map(q => q.key)); return; }
    }
    setSending(true); setSendError('');
    const visibleAnswers = Object.fromEntries(form.sections.flatMap(x => x.questions).filter(q => visible(q, answers) && !isEmpty(answers[q.key])).map(q => [q.key, answers[q.key]]));
    const res = await submitApplication({
      service: s.pageId, name: contact.name.trim(), email: contact.email.trim(), phone: contact.phone.trim(), contact: contact.contact,
      consent, declaration: agree, travel_date: contact.travelDate || null, answers: visibleAnswers, website: hp,
      files: Object.values(docs).flat().map(f => ({ id: f.id, token: f.token })),
      page: window.location.origin + window.location.pathname,
    });
    setSending(false);
    if (res.ok) {
      try { sessionStorage.removeItem(storeKey); } catch { /* fine */ }
      setSent({ reference: res.reference, confirmationSent: res.confirmationSent, email: contact.email.trim() });
      scrollTop();
      return;
    }
    if (res.answers) {
      setErrors(res.answers);
      const i = form.sections.findIndex(x => x.questions.some(q => res.answers![q.key]));
      if (i >= 0) { go('questions', i); focusFirstError(res.answers, form.sections[i].questions.map(q => q.key)); return; }
    }
    setSendError(res.message);
  };

  const stepIndex = STEPS.findIndex(x => x.id === step);

  if (sent) {
    return (
      <div className="apply" ref={top}>
        <div className="apply-panel apply-done">
          <span className="apply-done__icon"><Icon name="check" /></span>
          <p className="eyebrow">Application sent</p>
          <h2 tabIndex={-1}>Thank you, {contact.name.split(' ')[0]}.</h2>
          <p className="lede">Your {serviceInSentence(s.name, s.kind)} application is with our visa team.</p>
          <div className="apply-done__ref"><span>Your reference</span><strong>{sent.reference}</strong></div>
          <p className="muted">{sent.confirmationSent ? `We emailed a receipt to ${sent.email}.` : 'Keep this reference for your records.'} A consultant checks your answers and documents and contacts you on {contact.contact} about the next steps, the fees and your appointment. Nothing is lodged until you confirm.</p>
          <div className="cluster" style={{ justifyContent: 'center', marginTop: '1.5rem' }}>
            <Link className="btn btn--primary" href={backHref}>Back to the requirements</Link>
            <Link className="btn btn--ghost" href="/explore">Explore travel packages</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="apply" ref={top}>
      <ol className="stepper apply-stepper" aria-label="Application steps">
        {STEPS.map((x, i) => (
          <li key={x.id} className={i === stepIndex ? 'is-active' : i < stepIndex ? 'is-done' : ''} aria-current={i === stepIndex ? 'step' : undefined}>
            <span className="stepper__dot">{i < stepIndex ? <Icon name="check" /> : i + 1}</span>
            <span className="stepper__label">{x.label}</span>
            {i < STEPS.length - 1 ? <span className="stepper__line" /> : null}
          </li>
        ))}
      </ol>

      {step === 'details' ? (
        <form className="apply-panel" onSubmit={submitDetails} noValidate>
          <Head eyebrow={`Step 1 of 4 · ${s.name}`} title="Your details" text="So our consultant can reach you about this application. Use the applicant's name as it appears in the passport." />
          <div className="form-grid">
            <Field id="q-name" label="Full name" error={errors.name || ''}>
              <input className="input" id="q-name" autoComplete="name" value={contact.name} maxLength={120} onChange={e => setC('name', e.target.value)} aria-invalid={errors.name ? true : undefined} />
            </Field>
            <Field id="q-email" label="Email address" error={errors.email || ''}>
              <input className="input" id="q-email" type="email" autoComplete="email" value={contact.email} maxLength={254} onChange={e => setC('email', e.target.value)} aria-invalid={errors.email ? true : undefined} />
            </Field>
            <Field id="q-phone" label="Mobile number" error={errors.phone || ''}>
              <input className="input" id="q-phone" type="tel" autoComplete="tel" placeholder="+63 9XX XXX XXXX" value={contact.phone} maxLength={40} onChange={e => setC('phone', e.target.value)} aria-invalid={errors.phone ? true : undefined} />
            </Field>
            <Field id="q-contact" label="Preferred contact">
              <select className="select" id="q-contact" value={contact.contact} onChange={e => setC('contact', e.target.value)}>
                {CONTACT_CHANNELS.map(c => <option key={c}>{c}</option>)}
              </select>
            </Field>
            <Field id="q-travel" label="Planned travel date" help="Leave blank if you have not decided yet.">
              <input className="input" id="q-travel" type="date" min={todayISO()} value={contact.travelDate} onChange={e => setC('travelDate', e.target.value)} />
            </Field>
          </div>
          <Foot back={<Link className="btn btn--ghost" href={backHref}><Icon name="chevronLeft" /> Requirements</Link>} next="Continue" />
        </form>
      ) : null}

      {step === 'questions' && sec ? (
        <form className="apply-panel" onSubmit={submitSection} noValidate key={sec.key}>
          <Head eyebrow={`Step 2 of 4 · Section ${section + 1} of ${form.sections.length}`} title={sec.title}
            text={sec.intro || (section === 0 ? form.intro : '')} />
          <div className="apply-sections" aria-hidden="true">
            {form.sections.map((x, i) => <span key={x.key} className={i < section ? 'is-done' : i === section ? 'is-active' : ''} />)}
          </div>
          <div className="form-grid">
            {sec.questions.filter(q => visible(q, answers)).map(q => (
              <Question key={q.key} q={q} value={answers[q.key]} error={errors[q.key] || ''} onChange={v => setA(q.key, v)} />
            ))}
          </div>
          <Foot
            back={<button type="button" className="btn btn--ghost" onClick={() => (section > 0 ? (setSection(section - 1), scrollTop()) : go('details'))}><Icon name="chevronLeft" /> Back</button>}
            next={section < form.sections.length - 1 ? 'Next section' : 'Continue to documents'}
          />
        </form>
      ) : null}

      {step === 'documents' ? (
        <form className="apply-panel" onSubmit={submitDocuments} noValidate>
          <Head eyebrow="Step 3 of 4" title="Upload your documents"
            text="A clear phone photo or scan is fine: PDF, JPG or PNG, up to 4 MB each. Bring the originals to us later; we tell you when." />
          <div className="doc-list">
            {documents.map((d, i) => {
              const files = docs[d.key] || [];
              const up = uploading[d.key];
              const showGroup = i === 0 || documents[i - 1].group !== d.group;
              return (
                <div key={d.key}>
                  {showGroup ? <h3 className="doc-group">{d.group}</h3> : null}
                  <div className={`doc-row${docErrors[d.key] ? ' is-invalid' : ''}${files.length ? ' is-done' : ''}`} id={`doc-${d.key}`}>
                    <div className="doc-row__text">
                      <strong>{d.label}</strong>
                      <span className="doc-row__need">{d.required ? 'Required' : d.conditional ? 'If it applies to you' : 'Optional'}</span>
                      {d.details.length ? <span className="doc-row__details">{d.details.join(' · ')}</span> : null}
                    </div>
                    <div className="doc-row__side">
                      {files.map(f => (
                        <span key={f.id} className="doc-file">
                          <Icon name={f.type === 'pdf' ? 'file' : 'image'} />
                          <span className="doc-file__name">{f.name}</span>
                          <span className="doc-file__size">{fmtSize(f.size)}</span>
                          <button type="button" className="doc-file__remove" onClick={() => removeFile(d.key, f)} aria-label={`Remove ${f.name}`}><Icon name="x" /></button>
                        </span>
                      ))}
                      {up ? (
                        <span className="doc-progress" role="status">
                          <span>Uploading {up.name}…</span>
                          <span className="progress"><span className="progress__bar" style={{ width: `${up.pct}%` }} /></span>
                        </span>
                      ) : files.length < d.max ? (
                        <label className="btn btn--ghost btn--sm doc-add">
                          <Icon name="plus" /> {files.length ? 'Add another file' : 'Add file'}
                          <input type="file" className="sr-only" accept={ACCEPT} multiple={d.max > 1}
                            onChange={e => { void addFiles(d, e.target.files); e.target.value = ''; }} />
                        </label>
                      ) : null}
                      {docErrors[d.key] ? <span className="field__error" role="alert">{docErrors[d.key]}</span> : null}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="small muted doc-privacy"><Icon name="shield" /> Files are uploaded over a secure connection and go only to our visa team. Files you do not send are deleted within a day.</p>
          <Foot back={<button type="button" className="btn btn--ghost" onClick={() => go('questions', form.sections.length - 1)}><Icon name="chevronLeft" /> Back</button>}
            next={busy ? 'Uploading…' : 'Review application'} disabled={busy} />
        </form>
      ) : null}

      {step === 'review' ? (
        <form className="apply-panel" onSubmit={send} noValidate>
          <Head eyebrow="Step 4 of 4" title="Review and send" text="Check your answers. You can change anything before sending." />
          <ReviewBlock title="Your details" onEdit={() => go('details')}>
            <dl className="review-list">
              <dt>Name</dt><dd>{contact.name}</dd>
              <dt>Email</dt><dd>{contact.email}</dd>
              <dt>Mobile</dt><dd>{contact.phone}</dd>
              <dt>Preferred contact</dt><dd>{contact.contact}</dd>
              <dt>Planned travel</dt><dd>{contact.travelDate ? fmtDate(contact.travelDate) : 'Not decided yet'}</dd>
            </dl>
          </ReviewBlock>
          {form.sections.map((x, i) => {
            const rows = x.questions.filter(q => visible(q, answers) && !isEmpty(answers[q.key]));
            return (
              <ReviewBlock key={x.key} title={x.title} onEdit={() => go('questions', i)}>
                {rows.length ? (
                  <dl className="review-list">
                    {rows.map(q => <ReviewRow key={q.key} q={q} v={answers[q.key]} />)}
                  </dl>
                ) : <p className="small muted">No answers in this section.</p>}
              </ReviewBlock>
            );
          })}
          <ReviewBlock title="Documents" onEdit={() => go('documents')}>
            {Object.values(docs).flat().length ? (
              <ul className="review-docs">
                {documents.filter(d => docs[d.key]?.length).map(d => <li key={d.key}><Icon name="check" /> {d.label} <span className="muted">({docs[d.key].length} file{docs[d.key].length > 1 ? 's' : ''})</span></li>)}
              </ul>
            ) : <p className="small muted">No documents uploaded.</p>}
          </ReviewBlock>

          <div className="declaration">
            <h3>Terms and agreement</h3>
            <ol>{form.declaration.map(line => {
              const [head, ...rest] = line.split(': ');
              return <li key={line}>{rest.length ? <><strong>{head}.</strong> {rest.join(': ')}</> : line}</li>;
            })}</ol>
            <label className="checkbox"><input type="checkbox" checked={agree} onChange={e => { setAgree(e.target.checked); setSendError(''); }} /><span>I have read and agree to the terms above, and my answers are true and complete.</span></label>
            <label className="checkbox"><input type="checkbox" checked={consent} onChange={e => { setConsent(e.target.checked); setSendError(''); }} /><span>{CONSENT}</span></label>
          </div>
          <Honeypot value={hp} onChange={setHp} />
          {sendError ? <p className="form-error" role="alert"><Icon name="info" /><span>{sendError}</span></p> : null}
          <Foot back={<button type="button" className="btn btn--ghost" onClick={() => go('documents')}><Icon name="chevronLeft" /> Back</button>}
            next={sending ? 'Sending…' : 'Send application'} disabled={sending} />
        </form>
      ) : null}
    </div>
  );
}

function Head({ eyebrow, title, text }: { eyebrow: string; title: string; text?: string }) {
  return (
    <div className="visa-step__head">
      <p className="eyebrow">{eyebrow}</p>
      <h2 tabIndex={-1}>{title}</h2>
      {text ? <p className="muted">{text}</p> : null}
    </div>
  );
}

function Foot({ back, next, disabled }: { back: ReactNode; next: string; disabled?: boolean }) {
  return (
    <div className="visa-step__foot">
      {back}
      <button type="submit" className="btn btn--primary" disabled={disabled}>{next} <Icon name="arrowRight" /></button>
    </div>
  );
}

function ReviewBlock({ title, onEdit, children }: { title: string; onEdit: () => void; children: ReactNode }) {
  return (
    <section className="review-block">
      <div className="review-block__head"><h3>{title}</h3><button type="button" className="btn btn--link" onClick={onEdit}><Icon name="edit" /> Edit</button></div>
      {children}
    </section>
  );
}

function ReviewRow({ q, v }: { q: FormQuestion; v: Answer }) {
  const text = Array.isArray(v) ? v.join(', ') : q.kind === 'date' ? fmtDate(v) : v;
  return <><dt>{q.label}</dt><dd>{text}</dd></>;
}

function Question({ q, value, error, onChange }: { q: FormQuestion; value: Answer | undefined; error: string; onChange: (v: Answer) => void }) {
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
