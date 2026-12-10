'use client';
/* Visa Readiness Checker: a guided three-step flow that ends in an ILLUSTRATIVE
   checklist. No passport numbers, documents or other sensitive data are requested
   or stored. Only the destination, high-level answers and ticked items persist,
   in this browser's localStorage. */
import Link from 'next/link';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import { Field } from '@/components/forms/Field';
import { useActions } from '@/components/providers/ActionsProvider';
import { useModal } from '@/components/providers/ModalProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { useToday } from '@/components/providers/TodayProvider';
import { Icon } from '@/components/ui/Icon';
import { Picture } from '@/components/ui/Picture';
import { useSiteContent } from '@/components/providers/ContentProvider';
import { ruleApplies, visaQuestions } from '@/data/visa';
import { useFieldErrors } from '@/hooks/useFieldErrors';
import { motion } from '@/lib/motion';
import type { VisaAnswers, VisaDestination } from '@/types';

const KEY = 'dreamspree.visa.v1';
type Step = 1 | 2 | 3;

const DEFAULT_ANSWERS: VisaAnswers = {
  purpose: 'tourism', period: '', nationality: 'Philippines', employment: 'employed',
  visitedBefore: false, married: false, minors: false, sponsored: false,
};

interface Saved { dest?: string; answers?: Partial<VisaAnswers>; checked?: string[] }
function load(): Saved {
  try { return JSON.parse(localStorage.getItem(KEY) || 'null') || {}; } catch { return {}; }
}

const STEPS = ['Destination', 'Your trip', 'Checklist'];

export function VisaChecker() {
  const { visa: guides } = useSiteContent();
  const [step, setStep] = useState<Step>(1);
  const [dest, setDest] = useState('');
  const [answers, setAnswers] = useState<VisaAnswers>(DEFAULT_ANSWERS);
  const [checked, setChecked] = useState<Set<string>>(() => new Set());
  const root = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const navigated = useRef(false);
  const ready = useRef(false);

  const persist = useCallback((s: { dest: string; answers: VisaAnswers; checked: Set<string> }) => {
    try { localStorage.setItem(KEY, JSON.stringify({ dest: s.dest, answers: s.answers, checked: [...s.checked] })); } catch { /* storage unavailable */ }
  }, []);

  // Restore saved progress, or jump in from the homepage search (?dest=&purpose=&period=)
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const saved = load();
    const d = q.get('dest') || saved.dest || '';
    const a: VisaAnswers = { ...DEFAULT_ANSWERS, ...(saved.answers || {}) };
    if (q.get('purpose')) a.purpose = q.get('purpose')!;
    if (q.get('period')) a.period = q.get('period')!;
    const known = guides.some(x => x.id === d);
    /* eslint-disable react-hooks/set-state-in-effect -- localStorage and the URL are browser-only */
    setDest(known ? d : '');
    setAnswers(a);
    setChecked(new Set(saved.checked || []));
    if (known && (q.get('dest') || saved.checked?.length)) {
      navigated.current = true;
      setStep(q.get('dest') && !saved.checked?.length ? 2 : 3);
    }
    /* eslint-enable react-hooks/set-state-in-effect */
    ready.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- restore once, on arrival
  }, []);

  // Each step change: animate the new panel in, move focus to its heading, scroll to the checker
  useEffect(() => {
    if (!navigated.current) return;
    const el = panel.current;
    motion.stepIn(el);
    const h = el?.querySelector('h2');
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    root.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    motion.refresh();
  }, [step]);

  const go = (n: Step) => {
    if (n === step) return;
    navigated.current = true;
    if (panel.current) motion.stepOut(panel.current, () => setStep(n));
    else setStep(n);
  };

  const d = guides.find(x => x.id === dest);

  const choose = (id: string) => {
    setDest(id);
    persist({ dest: id, answers, checked });
  };

  const submitTrip = (a: VisaAnswers) => {
    setAnswers(a);
    persist({ dest, answers: a, checked });
    go(3);
  };

  const toggleItem = (id: string, on: boolean) => {
    const next = new Set(checked);
    if (on) next.add(id); else next.delete(id);
    setChecked(next);
    persist({ dest, answers, checked: next });
    return next;
  };

  const restart = () => {
    setDest('');
    setChecked(new Set());
    setAnswers(DEFAULT_ANSWERS);
    try { localStorage.removeItem(KEY); } catch { /* storage unavailable */ }
    go(1);
  };

  return (
    <section ref={root} className="section section--tight" aria-label="Visa readiness checker">
      <div className="container container--narrow" style={{ maxWidth: 960 }}>
        <ol className="stepper" aria-label="Progress">
          {STEPS.map((label, i) => {
            const n = i + 1;
            return (
              <li key={label} className={n === step ? 'is-active' : n < step ? 'is-done' : undefined} aria-current={n === step ? 'step' : 'false'}>
                <span className="stepper__dot">{n < step ? <Icon name="check" /> : n}</span>
                <span className="stepper__label">{label}</span>
                {n < STEPS.length ? <span className="stepper__line" aria-hidden="true" /> : null}
              </li>
            );
          })}
        </ol>
        <div ref={panel} className="visa-step" key={step}>
          {step === 1 || !d ? (
            <DestinationStep dest={dest} onChoose={choose} onNext={() => go(2)} />
          ) : step === 2 ? (
            <TripStep d={d} answers={answers} onBack={() => go(1)} onSubmit={submitTrip} />
          ) : (
            <ChecklistStep d={d} answers={answers} checked={checked} onToggle={toggleItem} onBack={() => go(2)} onRestart={restart} />
          )}
        </div>
      </div>
    </section>
  );
}

/* ---------- Step 1: destination ---------- */
function DestinationStep({ dest, onChoose, onNext }: { dest: string; onChoose: (id: string) => void; onNext: () => void }) {
  const { openEnquiry } = useActions();
  const { visa: guides } = useSiteContent();
  const checks = useRef<Record<string, HTMLSpanElement | null>>({});
  return (
    <>
      <div className="visa-step__head">
        <p className="eyebrow">Step 1 of 3</p>
        <h2 className="display">Where are you applying to go?</h2>
        <p className="lede">The demo covers the three most requested visa routes for Filipino travelers. Other destinations go straight to a consultant.</p>
      </div>
      <div className="dest-choice" role="group" aria-label="Destination">
        {guides.map(d => (
          <button key={d.id} type="button" className="dest-choice__btn" aria-pressed={dest === d.id} data-step-item
            onClick={() => { onChoose(d.id); motion.pop(checks.current[d.id]); }}>
            <Picture id={d.image} alt={d.name} w={640} h={480} label={d.name} />
            <span className="dest-choice__check" ref={el => { checks.current[d.id] = el; }}><Icon name="check" /></span>
            <div><strong>{d.name}</strong><span>{d.note}</span></div>
          </button>
        ))}
      </div>
      <p className="small muted" style={{ marginTop: '1rem' }}>
        Going somewhere else?{' '}
        <button type="button" className="btn btn--link" onClick={() => openEnquiry({ service: 'visa', title: 'Visa assistance for another destination' })}>Ask a consultant about your destination</button>.
      </p>
      <div className="visa-step__foot">
        <span />
        <button type="button" className="btn btn--primary btn--lg" disabled={!dest} onClick={onNext}>Continue <Icon name="arrowRight" className="arrow" /></button>
      </div>
    </>
  );
}

/* ---------- Step 2: trip details ---------- */
function TripStep({ d, answers, onBack, onSubmit }: { d: VisaDestination; answers: VisaAnswers; onBack: () => void; onSubmit: (a: VisaAnswers) => void }) {
  const today = useToday();
  const [a, setA] = useState<VisaAnswers>(answers);
  const { errors, validate, clear } = useFieldErrors<'period'>({ period: 'v-period' });
  const set = <K extends keyof VisaAnswers>(k: K, v: VisaAnswers[K]) => setA(x => ({ ...x, [k]: v }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate({ period: a.period }, { period: { required: true } })) return;
    onSubmit(a);
  };

  const flags: [keyof VisaAnswers, string][] = [
    ['visitedBefore', 'I have traveled to this destination (or an OECD country) before'],
    ['married', 'I am married'],
    ['minors', 'Traveling with children under 18'],
    ['sponsored', 'Someone else is funding my trip'],
  ];

  return (
    <>
      <div className="visa-step__head">
        <p className="eyebrow">Step 2 of 3 · {d.name}</p>
        <h2 className="display">Tell us about your trip</h2>
        <p className="lede">These answers shape your checklist. We never ask for passport numbers or document uploads in this checker.</p>
      </div>
      <form noValidate onSubmit={submit}>
        <div className="form-grid">
          <div className="field field--full">
            <span className="field__label" id="purpose-label">Purpose of travel</span>
            <div className="radio-cards radio-cards--3" role="radiogroup" aria-labelledby="purpose-label" data-step-item>
              {visaQuestions.purposes.map(p => (
                <label key={p.id} className="radio-card">
                  <input type="radio" name="purpose" value={p.id} checked={a.purpose === p.id} onChange={() => set('purpose', p.id)} />
                  <div><strong>{p.label}</strong><span>{p.hint}</span></div>
                </label>
              ))}
            </div>
          </div>
          <Field id="v-period" label="Intended travel period" error={errors.period || ''}>
            <input className="input" id="v-period" name="period" type="month" required value={a.period} min={today.slice(0, 7)}
              aria-invalid={errors.period ? true : undefined}
              onChange={e => { set('period', e.target.value); clear('period'); }} />
          </Field>
          <Field id="v-nat" label="Passport country" help="Checklists are written for Philippine passport holders.">
            <select className="select" id="v-nat" name="nationality" value={a.nationality} onChange={e => set('nationality', e.target.value)}>
              {visaQuestions.nationalities.map(n => <option key={n}>{n}</option>)}
            </select>
          </Field>
          <Field id="v-emp" label="Employment status">
            <select className="select" id="v-emp" name="employment" value={a.employment} onChange={e => set('employment', e.target.value)}>
              {visaQuestions.employment.map(x => <option key={x.id} value={x.id}>{x.label}</option>)}
            </select>
          </Field>
          <Field label="Travel circumstances">
            {flags.map(([k, label]) => (
              <label key={k} className="checkbox">
                <input type="checkbox" name={k} checked={!!a[k]} onChange={e => set(k, e.target.checked as never)} />
                <span>{label}</span>
              </label>
            ))}
          </Field>
        </div>
        <div className="visa-step__foot">
          <button type="button" className="btn btn--ghost" onClick={onBack}><Icon name="chevronLeft" /> Back</button>
          <button type="submit" className="btn btn--primary btn--lg">Build my checklist <Icon name="arrowRight" className="arrow" /></button>
        </div>
      </form>
    </>
  );
}

/* ---------- Step 3: checklist ---------- */
function ChecklistStep({ d, answers: a, checked, onToggle, onBack, onRestart }: {
  d: VisaDestination; answers: VisaAnswers; checked: Set<string>;
  onToggle: (id: string, on: boolean) => Set<string>; onBack: () => void; onRestart: () => void;
}) {
  const { openEnquiry, openCartNew } = useActions();
  const modal = useModal();
  const toast = useToast();
  const bar = useRef<HTMLDivElement>(null);

  const cats = d.categories
    .map(c => ({ ...c, items: c.items.filter(i => ruleApplies(i.showWhen, a)) }))
    .filter(c => c.items.length);
  const all = cats.flatMap(c => c.items);
  const review = all.filter(i => i.review);
  const doneCount = (set: Set<string>) => all.filter(i => set.has(i.id)).length;
  const done = doneCount(checked);
  const pct = all.length ? Math.round(done / all.length * 100) : 0;

  const periodLabel = a.period ? new Date(a.period + '-01T00:00:00').toLocaleDateString('en-PH', { month: 'long', year: 'numeric' }) : 'your travel period';
  const purposeLabel = visaQuestions.purposes.find(p => p.id === a.purpose)?.label || a.purpose;
  const employmentLabel = visaQuestions.employment.find(e => e.id === a.employment)?.label.toLowerCase() || '';

  // Set the bar without animation on first paint; later changes animate
  useLayoutEffect(() => { motion.progress(bar.current, pct, false); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const toggle = (id: string, on: boolean) => {
    const next = onToggle(id, on);
    const p = all.length ? Math.round(doneCount(next) / all.length * 100) : 0;
    motion.progress(bar.current, p);
    if (p === 100) toast('Checklist complete. Nice work! Send it to a consultant for review.');
  };

  const consult = () => openEnquiry({
    service: 'visa',
    destination: d.id === 'korea' ? 'South Korea' : d.id === 'japan' ? 'Japan' : 'Other',
    title: 'Request a visa consultation',
    subtitle: 'A consultant reviews your checklist and books the application appointment with you.',
    summary: [
      { label: 'Destination', value: d.name },
      { label: 'Purpose', value: purposeLabel },
      { label: 'Travel period', value: periodLabel },
      { label: 'Checklist', value: `${done} of ${all.length} prepared · ${review.length} to review` },
    ],
    cta: 'Request consultation',
    travelers: a.minors ? 3 : 1,
    message: `Visa consultation for ${d.name}, ${purposeLabel.toLowerCase()} trip in ${periodLabel}. Items to review: ${review.map(r => r.label).join('; ') || 'none flagged'}.`,
  });

  const confirmRestart = () => modal.open(
    <>
      <p className="muted">This clears your destination, answers and ticked items from this device.</p>
      <div className="cluster" style={{ justifyContent: 'flex-end', marginTop: '1rem' }}>
        <button type="button" className="btn btn--ghost" onClick={modal.close}>Keep my progress</button>
        <button type="button" className="btn btn--danger" onClick={() => { modal.close(); onRestart(); toast('Checker reset.'); }}>Start over</button>
      </div>
    </>,
    { title: 'Start over?' },
  );

  const exploreDest = d.id === 'korea' ? 'south-korea' : d.id === 'schengen' ? '' : d.id;

  return (
    <>
      <div className="visa-step__head">
        <p className="eyebrow">Step 3 of 3 · {d.name}</p>
        <h2 className="display">Your preparation checklist</h2>
        <p className="lede">
          {purposeLabel} trip in {periodLabel}, {employmentLabel}{a.minors ? ', traveling with children' : ''}{a.sponsored ? ', sponsored' : ''}. Tick items as you gather them. Progress is saved on this device only.
        </p>
      </div>
      <div className="notice notice--warn" style={{ marginBottom: '1.5rem' }} data-step-item>
        <Icon name="alert" />
        <div><strong>Illustrative demo checklist.</strong> Visa requirements change frequently and vary by applicant. Confirm current requirements with the relevant embassy or official visa centre and with your Dreamspree consultant before preparing documents.</div>
      </div>
      <div className="visa-summary" style={{ marginBottom: '1.5rem' }} data-step-item>
        <div className="stat"><strong>{done}</strong><span>of <span>{all.length}</span> items prepared</span></div>
        <div className="stat"><strong>{review.length}</strong><span>items to review with a consultant</span></div>
        <div className="stat"><strong style={{ fontSize: '1.05rem', lineHeight: 1.3 }}>{d.processing.split(';')[0]}</strong><span>typical processing (sample guidance)</span></div>
      </div>
      <div className="progress-head"><span>Preparation progress</span><span>{pct}%</span></div>
      <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="Checklist progress">
        <div className="progress__bar" ref={bar} />
      </div>
      <div className="stack" style={{ marginTop: '1.5rem' }}>
        {cats.map(c => (
          <section key={c.id} className="checklist-cat" data-step-item aria-labelledby={`cat-${c.id}`}>
            <div className="checklist-cat__head">
              <span className="checklist-cat__icon"><Icon name={c.icon || 'file'} /></span>
              <h3 id={`cat-${c.id}`}>{c.name}</h3>
              <span className="badge">{c.items.filter(i => checked.has(i.id)).length} / {c.items.length}</span>
            </div>
            {c.items.map(i => {
              const on = checked.has(i.id);
              return (
                <div key={i.id} className={`check-item${on ? ' is-done' : ''}`}>
                  <input type="checkbox" id={`ck-${i.id}`} checked={on} onChange={e => toggle(i.id, e.target.checked)} />
                  <label htmlFor={`ck-${i.id}`}><strong>{i.label}</strong><span>{i.why}</span></label>
                  {i.review ? <span className="badge badge--warn"><Icon name="alert" />Review with us</span> : null}
                </div>
              );
            })}
          </section>
        ))}
      </div>
      <div className="grid grid--2" style={{ marginTop: '2rem' }} data-step-item>
        <div className="info-card">
          <h3><Icon name="sparkles" />Next steps</h3>
          <ol style={{ paddingLeft: '1.2em', fontSize: 'var(--fs-sm)', color: 'var(--color-text-secondary)', display: 'grid', gap: 6 }}>
            <li>Gather the identity and financial documents first; bank certificates must be recent at lodgement.</li>
            <li>Ask your consultant to review anything marked <strong>Review with us</strong>.</li>
            <li>Dreamspree prepares the itinerary, flight and hotel reservations for the application.</li>
            <li>Book the appointment slot. {d.processing}</li>
            <li>{d.validity}</li>
          </ol>
        </div>
        <div className="info-card" style={{ background: 'var(--color-brand-dark)', color: 'var(--color-text-on-dark)', borderColor: 'transparent' }}>
          <h3 style={{ color: 'var(--color-text-on-dark)' }}><Icon name="headset" />Hand it to a consultant</h3>
          <p className="small" style={{ color: 'rgba(255,255,255,.8)' }}>Send this checklist summary to a Dreamspree consultant. They review your documents, book the appointment and prepare the supporting itinerary. No documents are uploaded here.</p>
          <div className="cluster" style={{ marginTop: '1rem' }}>
            <button type="button" className="btn btn--lime" onClick={() => openCartNew('visa', { country: d.id, ...(a.period ? { month: a.period } : {}) })}><Icon name="bagPlus" /> Add visa assistance to cart</button>
            <button type="button" className="btn btn--ghost-light btn--sm" onClick={consult}>Request a consultation</button>
            <Link className="btn btn--ghost-light btn--sm" href={exploreDest ? `/explore?dest=${exploreDest}` : '/explore'}>See {d.id === 'schengen' ? 'all' : d.name} packages</Link>
          </div>
        </div>
      </div>
      <div className="visa-step__foot">
        <button type="button" className="btn btn--ghost" onClick={onBack}><Icon name="chevronLeft" /> Edit answers</button>
        <div className="cluster">
          <button type="button" className="btn btn--ghost" onClick={confirmRestart}><Icon name="history" /> Start over</button>
          <button type="button" className="btn btn--ghost" onClick={() => window.print()}><Icon name="file" /> Print checklist</button>
        </div>
      </div>
    </>
  );
}
