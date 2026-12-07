import type { ReactNode } from 'react';
import { Icon } from '@/components/ui/Icon';
import type { IconName } from '@/types';

type Option = string | { value: string; label: string };

/** Select with an optional leading icon (the prototype's fSel). */
export function SelectField({ id, label, value, onChange, options, icon, full, children }: {
  id: string; label: ReactNode; value: string; onChange: (v: string) => void; options?: Option[]; icon?: IconName; full?: boolean; children?: ReactNode;
}) {
  return (
    <div className={`field${full ? ' field--full' : ''}`}>
      <label className="field__label" htmlFor={id}>{label}</label>
      <div className="field__control">
        {icon ? <Icon name={icon} /> : null}
        <select className="select" id={id} value={value} onChange={e => onChange(e.target.value)}>
          {options?.map(o => (typeof o === 'string' ? <option key={o}>{o}</option> : <option key={o.value} value={o.value}>{o.label}</option>))}
          {children}
        </select>
      </div>
    </div>
  );
}
