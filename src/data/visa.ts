/* Which documents apply to an applicant. Each document's "Show when" is chosen in
   the CMS (on the visa type or passport service page); these are the rules. */
import type { VisaAnswers, VisaRule } from '@/types';

export const PURPOSES: { id: VisaAnswers['purpose']; label: string }[] = [
  { id: 'tourism', label: 'Tourism' },
  { id: 'family', label: 'Visiting family or friends' },
  { id: 'business', label: 'Business' },
];

export const EMPLOYMENT: { id: VisaAnswers['employment']; label: string }[] = [
  { id: 'employed', label: 'Employed' },
  { id: 'self-employed', label: 'Self-employed or business owner' },
  { id: 'student', label: 'Student or minor' },
  { id: 'retired', label: 'Retired' },
  { id: 'unemployed', label: 'Not currently employed' },
];

export const DEFAULT_ANSWERS: VisaAnswers = {
  purpose: 'tourism', employment: 'employed', visitedBefore: false, married: false, minors: false, sponsored: false,
};

/** When each "Show when" choice in the CMS applies, from the traveler's answers. */
export const VISA_RULES: Record<VisaRule, (a: VisaAnswers) => boolean> = {
  always: () => true,
  first_time: a => !a.visitedBefore,
  married: a => a.married,
  minors: a => a.minors,
  sponsored: a => a.sponsored,
  employed: a => a.employment === 'employed',
  self_employed: a => a.employment === 'self-employed',
  student: a => a.employment === 'student',
  retired: a => a.employment === 'retired',
  unemployed: a => a.employment === 'unemployed',
  not_student: a => a.employment !== 'student',
  family: a => a.purpose === 'family',
  business: a => a.purpose === 'business',
};

/** An unknown rule (added in the CMS before the website learnt it) shows the item. */
export const ruleApplies = (rule: VisaRule, a: VisaAnswers) => (VISA_RULES[rule] ?? VISA_RULES.always)(a);
