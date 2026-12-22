'use client';
/* The documents for one visa or passport service, filtered to the applicant's
   situation. Ticks and the situation are remembered on this device only;
   nothing here is sent anywhere. */
import { useEffect, useMemo, useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { DEFAULT_ANSWERS, EMPLOYMENT, PURPOSES, ruleApplies } from '@/data/visa';
import type { VisaAnswers, VisaCategory } from '@/types';

const KEY = 'dreamspree.requirements.v1';

interface Saved { answers?: Partial<VisaAnswers>; ticked?: Record<string, string[]> }
function load(): Saved {
  try { return JSON.parse(localStorage.getItem(KEY) || 'null') || {}; } catch { return {}; }
}
function save(s: Saved) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage unavailable */ }
}

/** Lines of a document's details; a leading "- " or "• " is dropped. */
export const detailLines = (why: string) => why.split('\n').map(l => l.replace(/^\s*[-•*]\s*/, '').trim()).filter(Boolean);

export function Requirements({ id, categories, kind }: { id: string; categories: VisaCategory[]; kind: 'visa' | 'passport' }) {
  const [answers, setAnswers] = useState<VisaAnswers>(DEFAULT_ANSWERS);
  const [ticked, setTicked] = useState<Set<string>>(() => new Set());
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    const s = load();
    /* eslint-disable react-hooks/set-state-in-effect -- localStorage is browser-only */
    setAnswers({ ...DEFAULT_ANSWERS, ...(s.answers || {}) });
    setTicked(new Set(s.ticked?.[id] || []));
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [id]);

  const persist = (a: VisaAnswers, t: Set<string>) => {
    const s = load();
    save({ answers: a, ticked: { ...(s.ticked || {}), [id]: [...t] } });
  };
  const setAnswer = <K extends keyof VisaAnswers>(k: K, v: VisaAnswers[K]) => {
    const next = { ...answers, [k]: v };
    setAnswers(next);
    persist(next, ticked);
  };
  const toggle = (item: string, on: boolean) => {
    const next = new Set(ticked);
    if (on) next.add(item); else next.delete(item);
    setTicked(next);
    persist(answers, next);
  };

  const rules = useMemo(() => new Set(categories.flatMap(c => c.items.map(i => i.showWhen))), [categories]);
  const asks = {
    purpose: kind === 'visa' && (rules.has('family') || rules.has('business')),
    employment: ['employed', 'self_employed', 'student', 'retired', 'unemployed', 'not_student'].some(r => rules.has(r as never)),
    minors: rules.has('minors'), married: rules.has('married'), sponsored: rules.has('sponsored'),
    visitedBefore: rules.has('first_time'),
  };
  const filters = Object.values(asks).some(Boolean);

  const cats = categories
    .map(c => ({ ...c, items: c.items.filter(i => showAll || ruleApplies(i.showWhen, answers)) }))
    .filter(c => c.items.length);
  const all = cats.flatMap(c => c.items);
  const done = all.filter(i => ticked.has(i.id)).length;
  const pct = all.length ? Math.round((done / all.length) * 100) : 0;

  return (
    <div className="reqs">
      {filters ? (
        <div className="reqs__situation">
          <h3><Icon name="filter" /> Your situation</h3>
          <p className="small muted">We show the documents that apply to you. Your answers stay on this device.</p>
          <div className="reqs__controls">
            {asks.purpose ? (
              <label className="field">
                <span className="field__label">Purpose of the trip</span>
                <select className="select" value={answers.purpose} onChange={e => setAnswer('purpose', e.target.value as VisaAnswers['purpose'])}>
                  {PURPOSES.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}
                </select>
              </label>
            ) : null}
            {asks.employment ? (
              <label className="field">
                <span className="field__label">Work or study</span>
                <select className="select" value={answers.employment} onChange={e => setAnswer('employment', e.target.value as VisaAnswers['employment'])}>
                  {EMPLOYMENT.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}
                </select>
              </label>
            ) : null}
          </div>
          <div className="reqs__toggles">
            {asks.minors ? <label className="checkbox"><input type="checkbox" checked={answers.minors} onChange={e => setAnswer('minors', e.target.checked)} /><span>Children under 18 are applying</span></label> : null}
            {asks.married ? <label className="checkbox"><input type="checkbox" checked={answers.married} onChange={e => setAnswer('married', e.target.checked)} /><span>Married</span></label> : null}
            {asks.sponsored ? <label className="checkbox"><input type="checkbox" checked={answers.sponsored} onChange={e => setAnswer('sponsored', e.target.checked)} /><span>Someone else is paying for the trip</span></label> : null}
            {asks.visitedBefore ? <label className="checkbox"><input type="checkbox" checked={answers.visitedBefore} onChange={e => setAnswer('visitedBefore', e.target.checked)} /><span>I have visited before</span></label> : null}
          </div>
        </div>
      ) : null}

      <div className="reqs__progress">
        <div className="progress-head"><span>{done} of {all.length} documents ready</span><span>{pct}%</span></div>
        <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="Documents ready">
          <div className="progress__bar" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className="stack">
        {cats.map(c => (
          <section key={c.id} className="checklist-cat" aria-labelledby={`req-${id}-${c.id}`}>
            <div className="checklist-cat__head">
              <span className="checklist-cat__icon"><Icon name={c.icon || 'file'} /></span>
              <h3 id={`req-${id}-${c.id}`}>{c.name}</h3>
              <span className="badge">{c.items.filter(i => ticked.has(i.id)).length} / {c.items.length}</span>
            </div>
            {c.items.map(i => {
              const on = ticked.has(i.id);
              const lines = detailLines(i.why);
              return (
                <div key={i.id} className={`check-item${on ? ' is-done' : ''}`}>
                  <input type="checkbox" id={`ck-${id}-${i.id}`} checked={on} onChange={e => toggle(i.id, e.target.checked)} />
                  <label htmlFor={`ck-${id}-${i.id}`}>
                    <strong>{i.label}</strong>
                    {lines.length === 1 ? <span>{lines[0]}</span> : null}
                    {lines.length > 1 ? <ul className="check-item__details">{lines.map((l, n) => <li key={n}>{l}</li>)}</ul> : null}
                  </label>
                  <span className="check-item__tags">
                    {i.upload === 'required' ? <span className="badge badge--teal"><Icon name="file" />Upload when applying</span> : null}
                    {i.review ? <span className="badge badge--warn"><Icon name="alert" />Review with us</span> : null}
                  </span>
                </div>
              );
            })}
          </section>
        ))}
      </div>

      <div className="reqs__foot">
        {filters ? (
          <button type="button" className="btn btn--link" onClick={() => setShowAll(v => !v)}>
            {showAll ? 'Show only what applies to me' : 'Show every document'}
          </button>
        ) : <span />}
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => window.print()}><Icon name="file" /> Print checklist</button>
      </div>
    </div>
  );
}
