'use client';
/* Enquiry form (shared from every page). Sending emails it to the consultant team,
   with a receipt to the customer; nothing is stored on the website. */
import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Field } from '@/components/forms/Field';
import { Honeypot } from '@/components/forms/Honeypot';
import { useSiteContent } from '@/components/providers/ContentProvider';
import { useModal } from '@/components/providers/ModalProvider';
import { useToday } from '@/components/providers/TodayProvider';
import { Icon } from '@/components/ui/Icon';
import { CONSENT, CONTACT_CHANNELS, PRIVACY_NOTE, SERVICE_LABELS } from '@/data/company';
import { useFieldErrors } from '@/hooks/useFieldErrors';
import { sendForm } from '@/lib/forms';
import { fmtDate } from '@/lib/format';
import type { EnquiryPrefill } from '@/types';

type Key = 'name' | 'email' | 'phone' | 'service' | 'destination' | 'travelers' | 'message' | 'consent';
const IDS: Record<Key, string> = {
  name: 'enq-name', email: 'enq-email', phone: 'enq-phone', service: 'enq-service', destination: 'enq-dest',
  travelers: 'enq-pax', message: 'enq-msg', consent: 'enq-consent',
};

export function EnquiryForm({ pre }: { pre: EnquiryPrefill }) {
  const { destinations } = useSiteContent();
  const modal = useModal();
  const today = useToday();
  const [v, setV] = useState({
    name: '', email: '', phone: '', service: pre.service && SERVICE_LABELS[pre.service] ? pre.service : 'tours',
    destination: pre.destination || '', travelers: String(pre.travelers || 2), date: pre.date || '', contact: 'Viber',
    message: pre.message || '', consent: false,
  });
  const [sent, setSent] = useState<(typeof v & { ref: string; copied: boolean }) | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [hp, setHp] = useState('');
  const { errors, validate, clear } = useFieldErrors<Key>(IDS);
  const doneRef = useRef<HTMLButtonElement>(null);
  const set = <K extends keyof typeof v>(k: K, val: (typeof v)[K]) => { setV(s => ({ ...s, [k]: val })); clear(k as Key); };

  useEffect(() => { if (sent) doneRef.current?.focus(); }, [sent]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (sending) return;
    const ok = validate(v, {
      name: { required: true }, email: { required: true, email: true }, phone: { required: true, tel: true },
      service: { required: true }, destination: { required: true }, travelers: { required: true },
      message: { required: true, minLen: 12 }, consent: { checked: true },
    });
    if (!ok) return;
    setSending(true);
    setError('');
    const res = await sendForm('enquiry', {
      name: v.name.trim(), email: v.email.trim(), phone: v.phone.trim(), contact: v.contact, consent: v.consent,
      service: v.service, destination: v.destination, travelers: Number(v.travelers), date: v.date || null,
      message: v.message.trim(), topic: (pre.title || '').slice(0, 160),
      summary: (pre.summary || []).slice(0, 12).map(r => ({ label: r.label.slice(0, 80), value: r.value.slice(0, 300) })),
      website: hp,
    });
    setSending(false);
    if (!res.ok) { setError(res.message); return; }
    setSent({ ...v, ref: res.reference, copied: res.confirmationSent });
    modal.setTitle('Enquiry sent');
  };

  if (sent) {
    return (
      <div className="modal__success">
        <div className="success-icon"><Icon name="check" /></div>
        <h3 style={{ fontSize: 'var(--fs-xl)', marginBottom: '.5rem' }}>Thanks, {sent.name.trim().split(' ')[0]}. Your enquiry is on its way.</h3>
        <p className="muted" style={{ margin: '0 auto .75rem' }}>Reference <strong>{sent.ref}</strong></p>
        <p className="muted" style={{ maxWidth: '44ch', margin: '0 auto 1.25rem' }}>
          A Dreamspree consultant will contact you on {sent.contact} about your <strong>{SERVICE_LABELS[sent.service] || sent.service}</strong> request for <strong>{sent.destination}</strong>{sent.date ? ' around ' + fmtDate(sent.date) : ''}.
          {sent.copied ? <> We have emailed a copy to <strong>{sent.email}</strong>.</> : null}
        </p>
        <div className="cluster" style={{ justifyContent: 'center' }}>
          <button ref={doneRef} type="button" className="btn btn--primary" onClick={modal.close}>Done</button>
          <Link className="btn btn--ghost" href="/explore">Keep exploring</Link>
        </div>
      </div>
    );
  }

  return (
    <form className="enquiry-form" noValidate onSubmit={submit}>
      {pre.summary?.length ? (
        <div className="summary-box">
          {pre.summary.map(r => <div key={r.label} className={r.total ? 'total' : undefined}><span>{r.label}</span><strong>{r.value}</strong></div>)}
        </div>
      ) : null}
      <div className="form-grid">
        <Field id={IDS.name} label="Full name" error={errors.name || ''}>
          <input className="input" id={IDS.name} name="name" type="text" autoComplete="name" required maxLength={120} placeholder="Juan dela Cruz"
            value={v.name} onChange={e => set('name', e.target.value)} aria-invalid={errors.name ? true : undefined} />
        </Field>
        <Field id={IDS.email} label="Email" error={errors.email || ''}>
          <input className="input" id={IDS.email} name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.com"
            value={v.email} onChange={e => set('email', e.target.value)} aria-invalid={errors.email ? true : undefined} />
        </Field>
        <Field id={IDS.phone} label="Mobile number" error={errors.phone || ''}>
          <input className="input" id={IDS.phone} name="phone" type="tel" autoComplete="tel" required maxLength={40} placeholder="+63 9XX XXX XXXX"
            value={v.phone} onChange={e => set('phone', e.target.value)} aria-invalid={errors.phone ? true : undefined} />
        </Field>
        <Field id={IDS.service} label="Service" error={errors.service || ''}>
          <select className="select" id={IDS.service} name="service" required value={v.service} onChange={e => set('service', e.target.value)}>
            {Object.entries(SERVICE_LABELS).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
          </select>
        </Field>
        <Field id={IDS.destination} label="Preferred destination" error={errors.destination || ''}>
          <select className="select" id={IDS.destination} name="destination" required value={v.destination} onChange={e => set('destination', e.target.value)}
            aria-invalid={errors.destination ? true : undefined}>
            <option value="">Select a destination</option>
            {destinations.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
            <option value="Multiple / undecided">Multiple / undecided</option>
            <option value="Other">Other</option>
          </select>
        </Field>
        <Field id={IDS.travelers} label="Number of travelers" error={errors.travelers || ''}>
          <input className="input" id={IDS.travelers} name="travelers" type="number" min={1} max={100} required
            value={v.travelers} onChange={e => set('travelers', e.target.value)} aria-invalid={errors.travelers ? true : undefined} />
        </Field>
        <Field id="enq-date" label="Estimated travel date" help="Leave blank if you are still flexible." error="">
          <input className="input" id="enq-date" name="date" type="date" min={today} value={v.date} onChange={e => set('date', e.target.value)} />
        </Field>
        <Field id="enq-contact" label="Preferred contact">
          <select className="select" id="enq-contact" name="contact" value={v.contact} onChange={e => set('contact', e.target.value)}>
            {CONTACT_CHANNELS.map(c => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <Field id={IDS.message} label="Tell us about your trip" full error={errors.message || ''}>
          <textarea className="textarea" id={IDS.message} name="message" required maxLength={4000}
            placeholder="Who is traveling, what you would like to see, your budget range, and anything we should know."
            value={v.message} onChange={e => set('message', e.target.value)} aria-invalid={errors.message ? true : undefined} />
        </Field>
        <Field full error={errors.consent || ''}>
          <label className="checkbox">
            <input type="checkbox" id={IDS.consent} name="consent" required checked={v.consent} onChange={e => set('consent', e.target.checked)} />
            <span>{CONSENT}</span>
          </label>
        </Field>
      </div>
      <Honeypot value={hp} onChange={setHp} />
      {error ? <p className="form-error" role="alert"><Icon name="info" /><span>{error}</span></p> : null}
      <div className="cluster" style={{ marginTop: '1.5rem', justifyContent: 'space-between' }}>
        <span className="small muted">{PRIVACY_NOTE}</span>
        <button type="submit" className="btn btn--primary" disabled={sending} aria-busy={sending || undefined}>
          {sending ? 'Sending…' : <>{pre.cta || 'Send enquiry'} <Icon name="arrowRight" className="arrow" /></>}
        </button>
      </div>
    </form>
  );
}
