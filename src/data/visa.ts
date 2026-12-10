/* The Visa Readiness Checker's fixed questions. The destinations and their document
   checklists are edited in the CMS (Snippets → Visa checklists). */
import type { VisaAnswers, VisaQuestions, VisaRule } from '@/types';

export const visaQuestions: VisaQuestions = {
  purposes: [
    { id: 'tourism', label: 'Tourism', hint: 'Holiday, sightseeing, visiting attractions' },
    { id: 'family', label: 'Visiting family or friends', hint: 'Staying with a relative or friend who lives there' },
    { id: 'business', label: 'Business', hint: 'Meetings, conferences, trade events' },
  ],
  employment: [
    { id: 'employed', label: 'Employed' },
    { id: 'self-employed', label: 'Self-employed or business owner' },
    { id: 'student', label: 'Student' },
    { id: 'retired', label: 'Retired' },
    { id: 'unemployed', label: 'Not currently employed' },
  ],
  nationalities: ['Philippines', 'Other (please specify to your consultant)'],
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
