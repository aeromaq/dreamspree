import type { ReactNode } from 'react';

/** Label + control + help + error, matching the prototype's .field markup. */
export function Field({ id, label, error, help, full, className, children }: {
  id?: string; label?: ReactNode; error?: string; help?: ReactNode; full?: boolean; className?: string; children: ReactNode;
}) {
  const cls = ['field', full && 'field--full', error && 'is-invalid', className].filter(Boolean).join(' ');
  return (
    <div className={cls}>
      {label != null && (id ? <label className="field__label" htmlFor={id}>{label}</label> : <span className="field__label">{label}</span>)}
      {children}
      {help ? <span className="field__help">{help}</span> : null}
      {error !== undefined ? <span className="field__error" aria-live="polite">{error}</span> : null}
    </div>
  );
}
