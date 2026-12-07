'use client';
/* Traveler picker. On the page it is a button with a small popover; inside a modal
   (inline) the counters sit in the form, so nothing opens on top of other fields. */
import { forwardRef, useCallback, useId, useImperativeHandle, useRef, useState, type KeyboardEvent } from 'react';
import { Icon } from '@/components/ui/Icon';
import { motion } from '@/lib/motion';
import { GROUP_MAX, GROUP_MIN, PAX_MAX, groupSizeValid, paxLabel, type Pax } from '@/lib/pax';
import { revealPopover, useDismiss } from '@/hooks/useDismiss';
import type { FieldHandle } from './types';

interface Props {
  value: Pax;
  onChange: (v: Pax) => void;
  noun?: string;
  label?: string;
  inline?: boolean;
  /** Inline pickers span the full form row unless full is false. */
  full?: boolean;
  childNote?: string;
}

function CounterRow({ title, sub, value, noun, onStep, minusDisabled, plusDisabled, valRef }: {
  title: string; sub: string; value: number; noun: string; onStep: (d: number) => void;
  minusDisabled: boolean; plusDisabled: boolean; valRef?: (el: HTMLSpanElement | null) => void;
}) {
  return (
    <div className="counter-row">
      <div><strong>{title}</strong><span>{sub}</span></div>
      <div className="counter">
        <button type="button" className="counter__btn" aria-label={`Fewer ${noun}`} disabled={minusDisabled} onClick={() => onStep(-1)}><Icon name="minus" /></button>
        <span className="counter__val" aria-live="polite" ref={valRef}>{value}</span>
        <button type="button" className="counter__btn" aria-label={`More ${noun}`} disabled={plusDisabled} onClick={() => onStep(1)}><Icon name="plus" /></button>
      </div>
    </div>
  );
}

export const PaxPicker = forwardRef<FieldHandle, Props>(function PaxPicker(
  { value, onChange, noun = 'traveler', label = 'Travelers', inline, full = true, childNote = '2 to 11 years' },
  ref,
) {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const groupRef = useRef<HTMLInputElement>(null);
  const valEls = useRef<Record<string, HTMLSpanElement | null>>({});
  const [open, setOpen] = useState(false);
  const [groupText, setGroupText] = useState(String(value.group ? value.adults : GROUP_MIN));
  const [error, setError] = useState('');

  const { adults: a, children: c, rooms, group } = value;
  const roomsMax = Math.min(50, Math.max(1, a + c));

  const close = useCallback((focus?: boolean) => { setOpen(false); if (focus) btnRef.current?.focus(); }, []);
  useDismiss(rootRef, open && !inline, close);

  const validate = useCallback((): boolean => {
    if (!group) { setError(''); return true; }
    const n = Number(groupText);
    if (groupSizeValid(n)) { setError(''); return true; }
    if (!inline) setOpen(true);
    setError(`Enter a group size from ${GROUP_MIN} to ${GROUP_MAX}.`);
    requestAnimationFrame(() => { groupRef.current?.focus(); motion.shake(groupRef.current); });
    return false;
  }, [group, groupText, inline]);
  useImperativeHandle(ref, () => ({ validate }), [validate]);

  const step = (key: 'adults' | 'children' | 'rooms', d: number) => {
    const next = { ...value };
    if (key === 'rooms') next.rooms = Math.min(roomsMax, Math.max(1, (rooms || 1) + d));
    else next[key] = value[key] + d;
    if (next.rooms !== undefined) next.rooms = Math.min(next.rooms, Math.min(50, Math.max(1, next.adults + next.children)));
    onChange(next);
    motion.pop(valEls.current[key]);
  };

  const setGroup = (on: boolean) => {
    setError('');
    if (on) {
      const n = Math.max(GROUP_MIN, a + c);
      setGroupText(String(n));
      onChange({ ...value, adults: n, children: 0, group: true, ...(rooms !== undefined ? { rooms: Math.min(rooms, 50) } : {}) });
      requestAnimationFrame(() => { groupRef.current?.focus(); groupRef.current?.select(); });
    } else {
      const n = Math.min(PAX_MAX, Math.max(1, a));
      onChange({ ...value, adults: n, children: 0, group: false, ...(rooms !== undefined ? { rooms: Math.min(rooms, Math.max(1, n)) } : {}) });
    }
  };

  const onGroupInput = (text: string) => {
    setGroupText(text);
    setError('');
    const n = Math.round(Number(text) || 0);
    if (n >= GROUP_MIN && n <= GROUP_MAX) {
      onChange({ ...value, adults: n, children: 0, ...(rooms !== undefined ? { rooms: Math.min(rooms, Math.min(50, n)) } : {}) });
    }
  };

  const toggle = () => {
    const show = !open;
    setOpen(show);
    if (show) {
      requestAnimationFrame(() => {
        const target = group ? groupRef.current : popRef.current?.querySelector<HTMLButtonElement>('.counter-row:first-child .counter__btn:last-child');
        target?.focus({ preventScroll: true });
        revealPopover(popRef.current, btnRef.current);
      });
    }
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && open && !inline) { e.stopPropagation(); e.preventDefault(); close(true); }
  };

  const panel = (
    <>
      <div className="pax__counters" hidden={group}>
        <CounterRow title="Adults" sub="12 years and above" value={a} noun="adults" onStep={d => step('adults', d)}
          minusDisabled={a - 1 < 1} plusDisabled={a + c + 1 > PAX_MAX} valRef={el => { valEls.current.adults = el; }} />
        <CounterRow title="Children" sub={childNote} value={c} noun="children" onStep={d => step('children', d)}
          minusDisabled={c - 1 < 0} plusDisabled={a + c + 1 > PAX_MAX} valRef={el => { valEls.current.children = el; }} />
      </div>
      <div className="pax__group" hidden={!group}>
        <label className="pax__group-label" htmlFor={`${id}-g`}><strong>Group size</strong><span>{GROUP_MIN} to {GROUP_MAX} {noun}s</span></label>
        <input ref={groupRef} className="input pax__group-input" type="number" id={`${id}-g`} min={GROUP_MIN} max={GROUP_MAX} step={1}
          inputMode="numeric" value={groupText} onChange={e => onGroupInput(e.target.value)} />
        <p className="pax__note"><Icon name="users" /><span>Groups get a dedicated coordinator and group rates. Add children&apos;s ages in your notes.</span></p>
      </div>
      {rooms !== undefined && (
        <CounterRow title="Rooms" sub="We suggest a mix" value={rooms} noun="rooms" onStep={d => step('rooms', d)}
          minusDisabled={rooms - 1 < 1} plusDisabled={rooms + 1 > roomsMax} valRef={el => { valEls.current.rooms = el; }} />
      )}
      <button type="button" className={`btn btn--link btn--sm pax__switch${!group && a + c >= PAX_MAX ? ' is-hint' : ''}`} onClick={() => setGroup(!group)}>
        {group ? 'Back to individual counts' : `More than ${PAX_MAX}? Book as a group (up to ${GROUP_MAX})`}
      </button>
    </>
  );

  const text = paxLabel(a, c, noun, rooms, group);
  const invalid = error ? ' is-invalid' : '';

  if (inline) {
    return (
      <div ref={rootRef} className={`field pax pax--inline${full ? ' field--full' : ''}${invalid}`} role="group" aria-labelledby={`${id}-l`} onKeyDown={onKeyDown}>
        <span className="field__label" id={`${id}-l`}>{label}</span>
        <div className="pax__panel">{panel}</div>
        <span className="field__error" aria-live="polite">{error}</span>
      </div>
    );
  }
  return (
    <div ref={rootRef} className={`field pax${invalid}`} onKeyDown={onKeyDown}>
      <span className="field__label" id={`${id}-l`}>{label}</span>
      <button ref={btnRef} type="button" className="pax__btn" id={`${id}-b`} aria-haspopup="true" aria-expanded={open}
        aria-controls={`${id}-p`} aria-labelledby={`${id}-l ${id}-b`} onClick={toggle}>
        <Icon name="users" /><span>{text}</span><Icon name="chevronDown" className="pax__chev" />
      </button>
      <div ref={popRef} className="pax__pop" id={`${id}-p`} hidden={!open}>
        {panel}
        <button type="button" className="btn btn--sm btn--dark btn--block" onClick={() => { if (validate()) close(true); }}>Done</button>
      </div>
      <span className="field__error" aria-live="polite">{error}</span>
    </div>
  );
});
