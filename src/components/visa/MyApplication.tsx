'use client';
/* An applicant's own application: sign in with the reference and an emailed code, see
   everything they sent (blank answers read "N/A"), and change answers, contact details
   or documents. All changes are saved together, so the visa team gets one email per
   save. The sign-in token is kept in this tab only; closed applications are not shown. */
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Field } from '@/components/forms/Field';
import { useToast } from '@/components/providers/ToastProvider';
import { Icon } from '@/components/ui/Icon';
import { CONTACT_CHANNELS } from '@/data/company';
import {
  ACCEPT, getMine, keepSession, removeDocument, requestCode, saveMine, savedSession, signOut, uploadDocument, verifyCode,
  type Changes, type MyApplication, type Session, type UploadedDoc,
} from '@/lib/applications';
import { todayISO } from '@/lib/dates';
import { fmtDate } from '@/lib/format';
import { motion, motionEnabled } from '@/lib/motion';
import { checkValue } from '@/lib/validation';
import { checkAnswer, documentsFor, fmtSize, isEmpty, Question, ReviewRow, visible, type Answer, type Doc } from './questions';

type Phase = 'loading' | 'signin' | 'code' | 'view' | 'closed';
interface Contact { name: string; phone: string; contact: string; travelDate: string }
interface NewFile extends UploadedDoc { document: string; label: string }

const REFERENCE = /^DS[VP]-\d{6}-[A-Z0-9]{4}$/;
const RESEND_SECONDS = 60;
const CONTACT_BLOCK = 'contact';
const DOCS_BLOCK = 'documents';

/** What each stage means for the applicant (no promises about timing). */
const STATUS_HINT: Record<string, string> = {
  new: 'Our visa team has your application and will check it.',
  checking: 'A consultant is checking your answers and documents.',
  waiting: 'We need something from you. Please check your email and messages from our consultant.',
  lodged: 'Your application has been lodged. We will contact you when there is news.',
};

const tel = (p: string) => `tel:${p.replace(/\s/g, '')}`;
const longDate = (iso: string) => (iso ? new Date(iso).toLocaleDateString('en-PH', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Manila' }) : '');
const contactOf = (a: MyApplication): Contact => ({ name: a.contact.name, phone: a.contact.phone, contact: a.contact.contact || CONTACT_CHANNELS[0], travelDate: a.contact.travelDate || '' });
const same = (a: Answer | undefined, b: Answer | undefined) => {
  if (isEmpty(a) && isEmpty(b)) return true;
  if (Array.isArray(a) || Array.isArray(b)) return JSON.stringify([...(a as string[] || [])].sort()) === JSON.stringify([...(b as string[] || [])].sort());
  return String(a ?? '').trim() === String(b ?? '').trim();
};

export function MyApplicationView({ initialRef, phones, email: companyEmail }: { initialRef: string; phones: string[]; email: string }) {
  const toast = useToast();
  const [phase, setPhase] = useState<Phase>('loading');
  const [session, setSession] = useState<Session | null>(null);
  const [app, setApp] = useState<MyApplication | null>(null);
  const [closedMessage, setClosedMessage] = useState('');

  // Signing in
  const [reference, setReference] = useState(initialRef);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [signErrors, setSignErrors] = useState<Record<string, string>>({});
  const [signNote, setSignNote] = useState('');
  const [signing, setSigning] = useState(false);
  const [wait, setWait] = useState(0);
  // Set when the sign-in ended while there were unsaved changes: sign in again, then save
  const [reauth, setReauth] = useState<'' | 'ask' | 'code'>('');

  // Changes, kept here until saved
  const [open, setOpen] = useState<Set<string>>(new Set());
  const [contact, setContact] = useState<Contact>({ name: '', phone: '', contact: CONTACT_CHANNELS[0], travelDate: '' });
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [added, setAdded] = useState<NewFile[]>([]);
  const [removed, setRemoved] = useState<Set<string>>(new Set());
  const [newDoc, setNewDoc] = useState('');
  const [uploading, setUploading] = useState<{ name: string; pct: number } | null>(null);
  const [docError, setDocError] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const top = useRef<HTMLDivElement>(null);

  const reset = useCallback((a: MyApplication) => {
    setApp(a); setContact(contactOf(a)); setAnswers(a.answers); setAdded([]); setRemoved(new Set());
    setOpen(new Set()); setErrors({}); setSaveError(''); setDocError(''); setNewDoc('');
  }, []);

  const focusTop = useCallback(() => {
    requestAnimationFrame(() => {
      const el = top.current;
      if (!el) return;
      window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - 96), behavior: motionEnabled() ? 'smooth' : 'auto' });
      el.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
    });
  }, []);

  const showClosed = useCallback((message: string) => {
    keepSession(null); setSession(null); setApp(null); setClosedMessage(message); setPhase('closed');
  }, []);

  // Open the application if this tab is still signed in to it
  useEffect(() => {
    const saved = savedSession();
    if (!saved || (initialRef && saved.reference !== initialRef)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- session storage is browser-only
      setPhase('signin');
      return;
    }
    void getMine(saved.token).then(res => {
      if (res.ok) { setSession(saved); setReference(res.app.reference); reset(res.app); setPhase('view'); return; }
      if (res.closed) { showClosed(res.message); return; }
      keepSession(null); setReference(saved.reference); setPhase('signin');
    });
  }, [initialRef, reset, showClosed]);

  // Resend countdown
  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait(w => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  // Questions, documents and what has changed ------------------------------------------
  const form = app?.form || null;
  const documents: Doc[] = useMemo(() => (app ? documentsFor(app.requirements) : []), [app]);
  const docLabel = (key: string, fallback = '') => documents.find(d => d.key === key)?.label || fallback || 'Document';
  const keptFiles = app ? app.files.filter(f => !removed.has(f.id)) : [];
  const countFor = (key: string) => keptFiles.filter(f => f.document === key).length + added.filter(f => f.document === key).length;

  const changed = useMemo(() => {
    if (!app || !form) return false;
    const c = contactOf(app);
    if (c.name !== contact.name.trim() || c.phone !== contact.phone.trim() || c.contact !== contact.contact || c.travelDate !== contact.travelDate) return true;
    if (added.length || removed.size) return true;
    return form.sections.some(s => s.questions.some(q => !same(visible(q, answers) ? answers[q.key] : undefined, visible(q, app.answers) ? app.answers[q.key] : undefined)));
  }, [app, form, contact, answers, added, removed]);

  // Leaving with unsaved changes
  useEffect(() => {
    if (!changed) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [changed]);

  // Signing in -------------------------------------------------------------------------
  const askCode = async (ref: string, mail: string) => {
    setSigning(true);
    const res = await requestCode(ref, mail);
    setSigning(false);
    if (!res.ok) { setSignErrors({ form: res.message }); return false; }
    setSignErrors({}); setSignNote(res.message); setWait(RESEND_SECONDS); setCode('');
    return true;
  };

  const submitSignIn = async (e: FormEvent) => {
    e.preventDefault();
    const ref = reference.trim().toUpperCase();
    const errs: Record<string, string> = {
      reference: !ref ? 'Enter your reference.' : REFERENCE.test(ref) ? '' : 'Enter the reference as it appears in our email, like DSV-261222-AB12 or DSP-261222-AB12.',
      email: checkValue(email, { required: true, email: true }),
    };
    setSignErrors(errs);
    if (errs.reference || errs.email) {
      const id = errs.reference ? 'my-ref' : 'my-email';
      requestAnimationFrame(() => { const el = document.getElementById(id); el?.focus(); motion.shake(el?.closest('.field')); });
      return;
    }
    setReference(ref);
    if (await askCode(ref, email.trim())) {
      setPhase('code');
      window.history.replaceState(null, '', `/my-application?ref=${encodeURIComponent(ref)}`);
      requestAnimationFrame(() => document.getElementById('my-code')?.focus());
    }
  };

  const submitCode = async (e: FormEvent, after?: (s: Session) => void) => {
    e.preventDefault();
    const digits = code.replace(/\D/g, '');
    if (digits.length !== 6) { setSignErrors({ code: 'Enter the 6-digit code from the email.' }); document.getElementById('my-code')?.focus(); return; }
    setSigning(true);
    const res = await verifyCode(reference, digits);
    if (!res.ok) {
      setSigning(false);
      if (res.closed) { showClosed(res.message); return; }
      setSignErrors({ code: res.message }); motion.shake(document.getElementById('my-code')?.closest('.field')); return;
    }
    keepSession(res.session); setSession(res.session); setCode(''); setSignNote(''); setSignErrors({});
    if (after) { setSigning(false); after(res.session); return; }
    const mine = await getMine(res.session.token);
    setSigning(false);
    if (mine.ok) { reset(mine.app); setPhase('view'); focusTop(); return; }
    if (mine.closed) { showClosed(mine.message); return; }
    setSignErrors({ code: mine.message });
  };

  const leave = async () => {
    if (changed && !window.confirm('Sign out without saving your changes?')) return;
    if (session) void signOut(session.token);
    added.forEach(f => void removeDocument(f));
    keepSession(null); setSession(null); setApp(null); setEmail(''); setCode(''); setSignNote(''); setPhase('signin'); focusTop();
  };

  // Changing it --------------------------------------------------------------------------
  const setC = (k: keyof Contact, v: string) => { setContact(c => ({ ...c, [k]: v })); setErrors(e => (e[k] ? { ...e, [k]: '' } : e)); };
  const setA = (k: string, v: Answer) => { setAnswers(a => ({ ...a, [k]: v })); setErrors(e => (e[k] ? { ...e, [k]: '' } : e)); };

  const checkContact = () => ({
    name: checkValue(contact.name, { required: true, minLen: 2 }),
    phone: checkValue(contact.phone, { required: true, tel: true }),
  });
  const checkSection = (i: number) => {
    const errs: Record<string, string> = {};
    form?.sections[i].questions.forEach(q => { if (visible(q, answers)) { const m = checkAnswer(q, answers[q.key]); if (m) errs[q.key] = m; } });
    return errs;
  };
  const missingDocs = documents.filter(d => d.required && countFor(d.key) === 0);

  const focusError = (ids: string[], errs: Record<string, string>) => {
    const first = ids.find(id => errs[id]);
    if (!first) return;
    requestAnimationFrame(() => {
      const el = document.getElementById(`q-${first}`) || document.querySelector<HTMLElement>(`[data-q="${first}"] input`);
      el?.focus();
      motion.shake(el?.closest('.field'));
    });
  };

  const toggle = (block: string) => {
    if (!open.has(block)) {
      setOpen(o => new Set(o).add(block));
      requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-block="${block}"] input:not([type=hidden]), [data-block="${block}"] select, [data-block="${block}"] textarea`)?.focus());
      return;
    }
    // "Done": check this part before closing it (nothing is saved yet)
    let errs: Record<string, string> = {};
    let ids: string[] = [];
    if (block === CONTACT_BLOCK) { errs = checkContact(); ids = ['name', 'phone']; }
    const i = form?.sections.findIndex(s => s.key === block) ?? -1;
    if (i >= 0 && form) { errs = checkSection(i); ids = form.sections[i].questions.map(q => q.key); }
    if (Object.values(errs).some(Boolean)) { setErrors(e => ({ ...e, ...errs })); focusError(ids, errs); return; }
    setOpen(o => { const n = new Set(o); n.delete(block); return n; });
  };

  const addFiles = async (files: FileList | null) => {
    if (!files?.length || !app?.service.id) return;
    const doc = documents.find(d => d.key === newDoc);
    if (!doc) { setDocError('Choose which document you are adding first.'); document.getElementById('my-new-doc')?.focus(); return; }
    const room = doc.max - countFor(doc.key);
    if (room <= 0) { setDocError(`You can have up to ${doc.max} files for “${doc.label}”. Remove one first.`); return; }
    setDocError('');
    for (const file of [...files].slice(0, room)) {
      setUploading({ name: file.name, pct: 0 });
      const res = await uploadDocument(app.service.id, doc.key, file, pct => setUploading({ name: file.name, pct }));
      setUploading(null);
      if (res.ok) setAdded(a => [...a, { ...res.doc, document: doc.key, label: doc.label }]);
      else { setDocError(res.message); break; }
    }
  };
  const dropNew = (f: NewFile) => { setAdded(a => a.filter(x => x.id !== f.id)); void removeDocument(f); };
  const toggleRemove = (id: string) => setRemoved(r => { const n = new Set(r); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  const discard = () => {
    if (!app) return;
    added.forEach(f => void removeDocument(f));
    reset(app);
    toast('Your changes were discarded.');
  };

  const save = async (token = session?.token) => {
    if (!app || !form || !token) return;
    // Everything once more, so nothing is sent that the API would refuse
    const contactErrs = checkContact();
    const all: Record<string, string> = { ...Object.fromEntries(Object.entries(contactErrs).filter(([, v]) => v)) };
    form.sections.forEach((_, i) => Object.assign(all, checkSection(i)));
    if (Object.keys(all).length) {
      setErrors(all);
      const blocks = new Set(open);
      if (contactErrs.name || contactErrs.phone) blocks.add(CONTACT_BLOCK);
      form.sections.forEach(s => { if (s.questions.some(q => all[q.key])) blocks.add(s.key); });
      setOpen(blocks);
      setSaveError('Some answers need another look before saving.');
      focusError(['name', 'phone', ...form.sections.flatMap(s => s.questions.map(q => q.key))], all);
      return;
    }
    if (missingDocs.length) {
      setOpen(o => new Set(o).add(DOCS_BLOCK));
      setSaveError(`Please keep or add a file for “${missingDocs[0].label}”: it is required.`);
      return;
    }
    const body: Changes = {
      name: contact.name.trim(), phone: contact.phone.trim(), contact: contact.contact, travel_date: contact.travelDate || null,
      answers: Object.fromEntries(form.sections.flatMap(s => s.questions).filter(q => visible(q, answers) && !isEmpty(answers[q.key])).map(q => [q.key, answers[q.key]])),
      add_files: added.map(f => ({ id: f.id, token: f.token })),
      remove_files: [...removed],
    };
    setSaving(true); setSaveError('');
    const res = await saveMine(token, body);
    setSaving(false);
    if (res.ok) {
      reset(res.app);
      toast(res.saved ? 'Saved. Our visa team has been told what changed.' : 'Nothing was changed.');
      return;
    }
    if (res.closed) { showClosed(res.message); return; }
    if (res.signedOut) { setReauth('ask'); setSaveError(''); return; }
    if (res.answers || (res.fields && Object.keys(res.fields).length)) {
      const errs = { ...(res.fields || {}), ...(res.answers || {}) };
      setErrors(errs);
      const blocks = new Set(open);
      if (res.fields && Object.keys(res.fields).length) blocks.add(CONTACT_BLOCK);
      form.sections.forEach(s => { if (s.questions.some(q => errs[q.key])) blocks.add(s.key); });
      setOpen(blocks);
      focusError(['name', 'phone', ...form.sections.flatMap(s => s.questions.map(q => q.key))], errs);
    }
    setSaveError(res.message);
  };

  // The page -----------------------------------------------------------------------------
  const help = (
    <p className="small muted my-help">
      Need help? Call {phones.map((p, i) => <span key={p}>{i ? ' or ' : ''}<a href={tel(p)}>{p}</a></span>)}
      {companyEmail ? <>, or email <a href={`mailto:${companyEmail}`}>{companyEmail}</a></> : null}.
    </p>
  );

  if (phase === 'loading') {
    return <div className="apply-panel my-loading" ref={top} role="status">Opening your application…</div>;
  }

  if (phase === 'closed') {
    return (
      <div className="apply-panel apply-done" ref={top}>
        <span className="apply-done__icon apply-done__icon--muted"><Icon name="shield" /></span>
        <p className="eyebrow">{reference}</p>
        <h2 tabIndex={-1}>This application is closed</h2>
        <p className="muted">{closedMessage || 'It has been completed or cancelled, so it can no longer be viewed or changed online.'} For your privacy we do not show closed applications here.</p>
        <div className="cluster" style={{ justifyContent: 'center', marginTop: '1.5rem' }}>
          <Link className="btn btn--primary" href="/visa">Apply for another visa</Link>
          <button type="button" className="btn btn--ghost" onClick={() => { setPhase('signin'); setReference(''); }}>Open another application</button>
        </div>
        {help}
      </div>
    );
  }

  if (phase === 'signin' || phase === 'code') {
    return (
      <div className="my-signin" ref={top}>
        {phase === 'signin' ? (
          <form className="apply-panel" onSubmit={submitSignIn} noValidate>
            <div className="visa-step__head">
              <p className="eyebrow">Sign in</p>
              <h2 tabIndex={-1}>Open your application</h2>
              <p className="muted">Enter the reference from our email and the email address you applied with. We email you a one-time code to sign in.</p>
            </div>
            <div className="form-grid form-grid--single">
              <Field id="my-ref" label="Reference" error={signErrors.reference || ''} help="In our email, for example DSV-261222-AB12 (visa) or DSP-261222-AB12 (passport).">
                <input className="input input--code" id="my-ref" value={reference} maxLength={20} autoComplete="off" autoCapitalize="characters" spellCheck={false}
                  onChange={e => { setReference(e.target.value.toUpperCase()); setSignErrors({}); }} aria-invalid={signErrors.reference ? true : undefined} />
              </Field>
              <Field id="my-email" label="Email address" error={signErrors.email || ''}>
                <input className="input" id="my-email" type="email" autoComplete="email" value={email} maxLength={254}
                  onChange={e => { setEmail(e.target.value); setSignErrors({}); }} aria-invalid={signErrors.email ? true : undefined} />
              </Field>
            </div>
            {signErrors.form ? <p className="form-error" role="alert"><Icon name="info" /><span>{signErrors.form}</span></p> : null}
            <div className="visa-step__foot">
              <span className="small muted my-privacy"><Icon name="shield" /> Your application is never shown without the code.</span>
              <button type="submit" className="btn btn--primary" disabled={signing}>{signing ? 'Sending…' : 'Email me a code'} <Icon name="arrowRight" /></button>
            </div>
          </form>
        ) : (
          <form className="apply-panel" onSubmit={e => void submitCode(e)} noValidate>
            <div className="visa-step__head">
              <p className="eyebrow">{reference}</p>
              <h2 tabIndex={-1}>Check your email</h2>
              <p className="muted">{signNote}</p>
            </div>
            <Field id="my-code" label="6-digit code" error={signErrors.code || ''}>
              <input className="input input--otp" id="my-code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code}
                onChange={e => { setCode(e.target.value.replace(/\D/g, '').slice(0, 6)); setSignErrors({}); }} aria-invalid={signErrors.code ? true : undefined} />
            </Field>
            {signErrors.form ? <p className="form-error" role="alert"><Icon name="info" /><span>{signErrors.form}</span></p> : null}
            <p className="small muted my-resend">
              No email? Check your spam folder.{' '}
              {wait > 0 ? <span>You can ask for a new code in {wait} s.</span>
                : <button type="button" className="btn btn--link" onClick={() => void askCode(reference, email.trim())} disabled={signing}>Send a new code</button>}
            </p>
            <div className="visa-step__foot">
              <button type="button" className="btn btn--ghost" onClick={() => { setPhase('signin'); setSignErrors({}); }}><Icon name="chevronLeft" /> Change reference or email</button>
              <button type="submit" className="btn btn--primary" disabled={signing}>{signing ? 'Checking…' : 'Open application'} <Icon name="arrowRight" /></button>
            </div>
          </form>
        )}
        {help}
      </div>
    );
  }

  if (!app) return null;
  const editable = app.editable && !!form;
  const hint = STATUS_HINT[app.status];

  return (
    <div className="my-app" ref={top}>
      <div className="apply-panel my-summary">
        <div className="my-summary__top">
          <div>
            <p className="eyebrow">Your application</p>
            <h2 tabIndex={-1}>{app.service.name}</h2>
          </div>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => void leave()}>Sign out</button>
        </div>
        <dl className="my-summary__facts">
          <div><dt>Reference</dt><dd>{app.reference}</dd></div>
          <div><dt>Status</dt><dd><span className={`badge ${app.status === 'waiting' ? 'badge--warn' : 'badge--teal'}`}>{app.statusLabel}</span></dd></div>
          <div><dt>Sent</dt><dd>{longDate(app.submittedAt)}</dd></div>
          {app.updatedAt && longDate(app.updatedAt) !== longDate(app.submittedAt) ? <div><dt>Last changed</dt><dd>{longDate(app.updatedAt)}</dd></div> : null}
        </dl>
        {hint ? <p className="small muted">{hint}</p> : null}
        {editable ? (
          <p className="notice"><Icon name="info" /><span>You can change your answers, contact details and documents until we complete your application. Our visa team is told about every change you save.</span></p>
        ) : (
          <p className="notice notice--warn"><Icon name="alert" /><span>This application can no longer be changed online. Please contact us if something needs to change.</span></p>
        )}
      </div>

      {reauth ? (
        <div className="apply-panel my-reauth" role="alert">
          <h3>Sign in again to save</h3>
          <p className="small muted">For your privacy you were signed out after a while without activity. Your changes are still here: we email a code to {app.contact.email}, then save them.</p>
          {reauth === 'ask' ? (
            <button type="button" className="btn btn--primary btn--sm" disabled={signing}
              onClick={async () => { setEmail(app.contact.email); if (await askCode(app.reference, app.contact.email)) setReauth('code'); }}>
              {signing ? 'Sending…' : 'Email me a code'}
            </button>
          ) : (
            <form className="my-reauth__form" noValidate onSubmit={e => void submitCode(e, s => { setReauth(''); void save(s.token); })}>
              <Field id="my-code" label="6-digit code" error={signErrors.code || ''}>
                <input className="input input--otp" id="my-code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code}
                  onChange={e => { setCode(e.target.value.replace(/\D/g, '').slice(0, 6)); setSignErrors({}); }} />
              </Field>
              <button type="submit" className="btn btn--primary btn--sm" disabled={signing}>{signing ? 'Checking…' : 'Sign in and save'}</button>
            </form>
          )}
          {signErrors.form ? <p className="form-error"><Icon name="info" /><span>{signErrors.form}</span></p> : null}
        </div>
      ) : null}

      <Block id={CONTACT_BLOCK} title="Your details" editable={editable} open={open.has(CONTACT_BLOCK)} onToggle={toggle}>
        {open.has(CONTACT_BLOCK) ? (
          <div className="form-grid">
            <Field id="q-name" label="Full name" error={errors.name || ''}>
              <input className="input" id="q-name" autoComplete="name" value={contact.name} maxLength={120} onChange={e => setC('name', e.target.value)} aria-invalid={errors.name ? true : undefined} />
            </Field>
            <Field id="q-email" label="Email address" help="To use a different email, please contact us.">
              <input className="input" id="q-email" type="email" value={app.contact.email} readOnly aria-readonly="true" />
            </Field>
            <Field id="q-phone" label="Mobile number" error={errors.phone || ''}>
              <input className="input" id="q-phone" type="tel" autoComplete="tel" value={contact.phone} maxLength={40} onChange={e => setC('phone', e.target.value)} aria-invalid={errors.phone ? true : undefined} />
            </Field>
            <Field id="q-contact" label="Preferred contact">
              <select className="select" id="q-contact" value={contact.contact} onChange={e => setC('contact', e.target.value)}>
                {CONTACT_CHANNELS.map(c => <option key={c}>{c}</option>)}
              </select>
            </Field>
            <Field id="q-travel_date" label="Planned travel date" help="Leave blank if you have not decided yet." error={errors.travel_date || ''}>
              <input className="input" id="q-travel_date" type="date" min={todayISO()} value={contact.travelDate} onChange={e => setC('travelDate', e.target.value)} />
            </Field>
          </div>
        ) : (
          <dl className="review-list">
            <dt>Name</dt><dd>{contact.name}</dd>
            <dt>Email</dt><dd>{app.contact.email}</dd>
            <dt>Mobile</dt><dd>{contact.phone}</dd>
            <dt>Preferred contact</dt><dd>{contact.contact}</dd>
            <dt>Planned travel</dt><dd className={contact.travelDate ? undefined : 'is-blank'}>{contact.travelDate ? fmtDate(contact.travelDate) : 'Not decided yet'}</dd>
          </dl>
        )}
      </Block>

      {form ? form.sections.map(sec => {
        const isOpen = open.has(sec.key);
        const rows = sec.questions.filter(q => visible(q, answers));
        return (
          <Block key={sec.key} id={sec.key} title={sec.title} editable={editable} open={isOpen} onToggle={toggle}>
            {isOpen ? (
              <div className="form-grid">
                {rows.map(q => <Question key={q.key} q={q} value={answers[q.key]} error={errors[q.key] || ''} onChange={v => setA(q.key, v)} />)}
              </div>
            ) : rows.length ? (
              <dl className="review-list">{rows.map(q => <ReviewRow key={q.key} q={q} v={answers[q.key]} />)}</dl>
            ) : <p className="small muted">No questions in this section apply to you.</p>}
          </Block>
        );
      }) : (
        <p className="notice"><Icon name="info" /><span>The questions for this service have changed since you applied, so your answers are with our visa team only. Please contact us if something needs to change.</span></p>
      )}

      <Block id={DOCS_BLOCK} title="Documents" editable={editable} open={open.has(DOCS_BLOCK)} onToggle={toggle}>
        {app.files.length || added.length ? (
          <ul className="my-docs">
            {app.files.map(f => {
              const gone = removed.has(f.id);
              return (
                <li key={f.id} className={gone ? 'is-removed' : undefined}>
                  <Icon name={f.type === 'pdf' ? 'file' : 'image'} />
                  <span className="my-docs__text"><strong>{docLabel(f.document, f.label)}</strong><span>{f.name} · {fmtSize(f.size)}{gone ? ' · Will be removed' : ''}</span></span>
                  {open.has(DOCS_BLOCK) ? (
                    <button type="button" className="btn btn--link" onClick={() => toggleRemove(f.id)} aria-label={`${gone ? 'Keep' : 'Remove'} ${f.name}`}>{gone ? 'Keep' : 'Remove'}</button>
                  ) : null}
                </li>
              );
            })}
            {added.map(f => (
              <li key={f.id} className="is-new">
                <Icon name={f.type === 'pdf' ? 'file' : 'image'} />
                <span className="my-docs__text"><strong>{f.label} <span className="badge badge--teal">New</span></strong><span>{f.name} · {fmtSize(f.size)}</span></span>
                <button type="button" className="btn btn--link" onClick={() => dropNew(f)} aria-label={`Remove ${f.name}`}>Remove</button>
              </li>
            ))}
          </ul>
        ) : <p className="small muted">No documents yet.</p>}
        {open.has(DOCS_BLOCK) ? (
          <div className="my-docs__add">
            <Field id="my-new-doc" label="Add a document" error={docError}>
              <select className="select" id="my-new-doc" value={newDoc} onChange={e => { setNewDoc(e.target.value); setDocError(''); }}>
                <option value="">Choose which document…</option>
                {documents.map(d => <option key={d.key} value={d.key}>{d.label}{d.required ? ' (required)' : ''}</option>)}
              </select>
            </Field>
            {uploading ? (
              <span className="doc-progress" role="status">
                <span>Uploading {uploading.name}…</span>
                <span className="progress"><span className="progress__bar" style={{ width: `${uploading.pct}%` }} /></span>
              </span>
            ) : (
              <label className={`btn btn--ghost doc-add${newDoc ? '' : ' is-disabled'}`}>
                <Icon name="plus" /> Choose file
                <input type="file" className="sr-only" accept={ACCEPT} multiple
                  onClick={e => { if (!newDoc) { e.preventDefault(); setDocError('Choose which document you are adding first.'); } }}
                  onChange={e => { void addFiles(e.target.files); e.target.value = ''; }} />
              </label>
            )}
            <p className="small muted doc-privacy"><Icon name="shield" /> PDF, JPG or PNG, up to 4 MB each. New files reach our visa team only when you save.</p>
          </div>
        ) : null}
      </Block>

      {help}

      {changed || saving ? (
        <div className="my-savebar" role="region" aria-label="Unsaved changes">
          <span className="my-savebar__text"><Icon name="edit" /> You have unsaved changes</span>
          {saveError ? <span className="my-savebar__error" role="alert">{saveError}</span> : null}
          <div className="my-savebar__actions">
            <button type="button" className="btn btn--sm my-savebar__discard" onClick={discard} disabled={saving}>Discard</button>
            <button type="button" className="btn btn--primary btn--sm" onClick={() => void save()} disabled={saving || !!uploading}>{saving ? 'Saving…' : 'Save changes'}</button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Block({ id, title, editable, open, onToggle, children }: {
  id: string; title: string; editable: boolean; open: boolean; onToggle: (id: string) => void; children: ReactNode;
}) {
  return (
    <section className={`review-block${open ? ' is-editing' : ''}`} data-block={id} aria-label={title}>
      <div className="review-block__head">
        <h3>{title}</h3>
        {editable ? (
          <button type="button" className="btn btn--link" onClick={() => onToggle(id)} aria-expanded={open}>
            {open ? <><Icon name="check" /> Done</> : <><Icon name="edit" /> Edit</>}
          </button>
        ) : null}
      </div>
      {children}
    </section>
  );
}
