/* Field rules shared by every form (the prototype's DS.validate). */
export interface Rule {
  required?: boolean;
  email?: boolean;
  tel?: boolean;
  minLen?: number;
  /** Required checkbox. */
  checked?: boolean;
}

export function checkValue(v: unknown, rule: Rule): string {
  if (rule.checked) return v ? '' : 'This field is required.';
  const s = String(v ?? '').trim();
  if (rule.required && !s) return 'This field is required.';
  if (s && rule.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s)) return 'Enter a valid email address.';
  if (s && rule.tel && s.replace(/\D/g, '').length < 7) return 'Enter a valid phone number.';
  if (s && rule.minLen && s.length < rule.minLen) return `Please add a little more detail (at least ${rule.minLen} characters).`;
  return '';
}
