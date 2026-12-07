/* Mock data ported verbatim from the static prototype (js/data.js).
   ALL PRICES, DATES, SEATS AND POLICIES ARE ILLUSTRATIVE SAMPLE DATA. */
import type { VisaData } from '@/types';

/* ---------- Visa Readiness Checker (illustrative demo checklists) ---------- */
export const visa: VisaData = {
  purposes: [
    { id: 'tourism', label: 'Tourism', hint: 'Holiday, sightseeing, visiting attractions' },
    { id: 'family', label: 'Visiting family or friends', hint: 'Staying with a relative or friend who lives there' },
    { id: 'business', label: 'Business', hint: 'Meetings, conferences, trade events' }
  ],
  employment: [
    { id: 'employed', label: 'Employed' },
    { id: 'self-employed', label: 'Self-employed or business owner' },
    { id: 'student', label: 'Student' },
    { id: 'retired', label: 'Retired' },
    { id: 'unemployed', label: 'Not currently employed' }
  ],
  nationalities: ['Philippines', 'Other (please specify to your consultant)'],
  destinations: [
    {
      id: 'japan', name: 'Japan', image: '1526481280693-3bfa7568e0f3', note: 'Tourist visa for Philippine passport holders, usually lodged through an accredited agency.',
      processing: 'Typical processing 5 to 10 working days after lodgement; appointment slots can be weeks out.',
      validity: 'Single-entry visas are commonly issued for stays of up to 15 days.',
      categories: [
        { id: 'identity', name: 'Identity & application', icon: 'passport', items: [
          { id: 'jp-passport', label: 'Passport valid for the trip, with at least 2 blank pages', why: 'Japan accepts passports valid for the duration of stay, but airlines often apply a 6-month rule.' },
          { id: 'jp-form', label: 'Completed visa application form', why: 'Signed in the same way as your passport signature.' },
          { id: 'jp-photo', label: '4.5 cm × 4.5 cm photo, white background, taken in the last 6 months', why: 'Pasted on the form, not stapled.' },
          { id: 'jp-psa', label: 'PSA birth certificate', why: 'Required for first-time applicants.', cond: a => !a.visitedBefore },
          { id: 'jp-marriage', label: 'PSA marriage certificate', why: 'Required if married; also used to link family members on one application.', cond: a => a.married }
        ] },
        { id: 'finance', name: 'Financial capacity', icon: 'bank', items: [
          { id: 'jp-bank', label: 'Bank certificate issued within the last 30 days', why: 'Shows you can fund the trip. Your consultant will advise on a comfortable balance for your itinerary.' },
          { id: 'jp-itr', label: 'Income Tax Return (ITR Form 2316) or ITR for business owners', why: 'Evidence of regular income.', cond: a => a.employment !== 'student' },
          { id: 'jp-sponsor', label: 'Sponsor’s guarantee letter, bank certificate and relationship proof', why: 'Needed when someone else is paying for your trip.', cond: a => a.sponsored, review: true }
        ] },
        { id: 'work', name: 'Employment or study', icon: 'briefcase', items: [
          { id: 'jp-coe', label: 'Certificate of employment with position, salary and start date', why: 'On company letterhead with signatory details.', cond: a => a.employment === 'employed' },
          { id: 'jp-leave', label: 'Approved leave of absence', why: 'Confirms you will return to work.', cond: a => a.employment === 'employed' },
          { id: 'jp-dti', label: 'DTI or SEC registration and mayor’s permit', why: 'Business owners show the business exists and is operating.', cond: a => a.employment === 'self-employed' },
          { id: 'jp-school', label: 'School certificate of enrolment', why: 'For students; a parent usually sponsors.', cond: a => a.employment === 'student' },
          { id: 'jp-retire', label: 'Proof of pension or retirement income', why: 'Retirees show ongoing income or savings.', cond: a => a.employment === 'retired', review: true },
          { id: 'jp-unemployed', label: 'Explanation letter and sponsor documents', why: 'Applicants without current employment are usually sponsored. Your consultant will advise.', cond: a => a.employment === 'unemployed', review: true }
        ] },
        { id: 'trip', name: 'Trip details', icon: 'calendar', items: [
          { id: 'jp-itin', label: 'Daily itinerary in Japan', why: 'Dreamspree prepares this from your package.' },
          { id: 'jp-flight', label: 'Flight reservation (not yet ticketed)', why: 'Do not buy non-refundable tickets before approval.' },
          { id: 'jp-hotel', label: 'Hotel bookings matching the itinerary', why: 'Prepared by your consultant.' },
          { id: 'jp-invite', label: 'Invitation letter and host documents', why: 'When visiting family or friends in Japan.', cond: a => a.purpose === 'family', review: true },
          { id: 'jp-biz', label: 'Company letter of guarantee and business invitation', why: 'For business visits.', cond: a => a.purpose === 'business', review: true },
          { id: 'jp-minor', label: 'Documents for traveling minors: birth certificate, parental consent if one parent is not traveling', why: 'Applies to travelers under 18.', cond: a => a.minors, review: true }
        ] }
      ]
    },
    {
      id: 'korea', name: 'South Korea', image: '1538669715315-155098f0fb1d', note: 'Short-term visa (C-3) for Philippine passport holders, lodged through the Korea Visa Application Center.',
      processing: 'Typical processing 5 to 10 working days; longer during peak season.',
      validity: 'Single-entry short-term visas are common for first-time visitors.',
      categories: [
        { id: 'identity', name: 'Identity & application', icon: 'passport', items: [
          { id: 'kr-passport', label: 'Passport valid for at least 6 months beyond your stay', why: 'With old passports if you have previous Korean or OECD visas.' },
          { id: 'kr-form', label: 'Completed visa application form', why: 'Printed, with no blanks.' },
          { id: 'kr-photo', label: '3.5 cm × 4.5 cm photo, white background, taken in the last 6 months', why: 'Pasted on the form.' },
          { id: 'kr-psa', label: 'PSA birth certificate', why: 'Required for first-time applicants.', cond: a => !a.visitedBefore },
          { id: 'kr-marriage', label: 'PSA marriage certificate', why: 'If married.', cond: a => a.married }
        ] },
        { id: 'finance', name: 'Financial capacity', icon: 'bank', items: [
          { id: 'kr-bank', label: 'Original bank certificate with account type, balance and date opened', why: 'Issued within the last 30 days.' },
          { id: 'kr-statement', label: 'Bank statement for the last 3 months', why: 'Shows regular transactions, not a one-off deposit.' },
          { id: 'kr-itr', label: 'ITR (Form 2316) with BIR stamp or ITR for business owners', why: 'Proof of income.', cond: a => a.employment !== 'student' },
          { id: 'kr-sponsor', label: 'Sponsor’s affidavit of support, bank documents and relationship proof', why: 'Needed when a sponsor funds the trip.', cond: a => a.sponsored, review: true }
        ] },
        { id: 'work', name: 'Employment or study', icon: 'briefcase', items: [
          { id: 'kr-coe', label: 'Certificate of employment with salary and date hired', why: 'Original, on letterhead.', cond: a => a.employment === 'employed' },
          { id: 'kr-dti', label: 'Business registration (DTI or SEC) and mayor’s permit', why: 'For business owners.', cond: a => a.employment === 'self-employed' },
          { id: 'kr-school', label: 'School certificate and parent’s documents', why: 'Students are usually sponsored by a parent.', cond: a => a.employment === 'student' },
          { id: 'kr-retire', label: 'Pension or retirement proof', why: 'For retirees.', cond: a => a.employment === 'retired', review: true },
          { id: 'kr-unemployed', label: 'Explanation letter and sponsor documents', why: 'Discuss with your consultant.', cond: a => a.employment === 'unemployed', review: true }
        ] },
        { id: 'trip', name: 'Trip details', icon: 'calendar', items: [
          { id: 'kr-itin', label: 'Day-by-day itinerary', why: 'Prepared from your package.' },
          { id: 'kr-flight', label: 'Flight reservation', why: 'Do not ticket before approval.' },
          { id: 'kr-hotel', label: 'Hotel booking', why: 'Prepared by your consultant.' },
          { id: 'kr-invite', label: 'Invitation letter and host’s ID or residence card', why: 'When visiting family or friends.', cond: a => a.purpose === 'family', review: true },
          { id: 'kr-biz', label: 'Business invitation and company letter', why: 'For business visits.', cond: a => a.purpose === 'business', review: true },
          { id: 'kr-minor', label: 'Minor’s documents: birth certificate and parental consent', why: 'For travelers under 18.', cond: a => a.minors, review: true }
        ] }
      ]
    },
    {
      id: 'schengen', name: 'Schengen (Europe)', image: '1523906834658-6e24ef2386f9', note: 'A short-stay Schengen visa, applied for at the embassy or visa centre of your main destination.',
      processing: 'Allow 15 to 45 days after biometrics; appointments in Manila can be several weeks out.',
      validity: 'Covers up to 90 days in any 180-day period across Schengen states.',
      categories: [
        { id: 'identity', name: 'Identity & application', icon: 'passport', items: [
          { id: 'sc-passport', label: 'Passport issued within the last 10 years, valid 3 months beyond departure from Schengen, with 2 blank pages', why: 'A strict rule across all Schengen states.' },
          { id: 'sc-form', label: 'Completed Schengen application form', why: 'Usually completed online then printed and signed.' },
          { id: 'sc-photo', label: 'Two 35 mm × 45 mm photos meeting ICAO standards', why: 'Taken within the last 6 months.' },
          { id: 'sc-psa', label: 'PSA birth certificate', why: 'For first-time applicants.', cond: a => !a.visitedBefore },
          { id: 'sc-marriage', label: 'PSA marriage certificate', why: 'If married.', cond: a => a.married }
        ] },
        { id: 'finance', name: 'Financial capacity', icon: 'bank', items: [
          { id: 'sc-bank', label: 'Bank statements for the last 3 to 6 months', why: 'Each state sets its own daily subsistence amount; your consultant will explain the figure for your main destination.' },
          { id: 'sc-bankcert', label: 'Bank certificate', why: 'Issued within the last 30 days.' },
          { id: 'sc-itr', label: 'ITR for the last year', why: 'Proof of income.', cond: a => a.employment !== 'student' },
          { id: 'sc-sponsor', label: 'Sponsor’s formal obligation or affidavit, ID, bank documents', why: 'Some states require a notarised sponsorship form.', cond: a => a.sponsored, review: true }
        ] },
        { id: 'work', name: 'Employment or study', icon: 'briefcase', items: [
          { id: 'sc-coe', label: 'Certificate of employment and approved leave', why: 'Original, on letterhead.', cond: a => a.employment === 'employed' },
          { id: 'sc-dti', label: 'Business registration and latest permit', why: 'For business owners.', cond: a => a.employment === 'self-employed' },
          { id: 'sc-school', label: 'School enrolment certificate', why: 'For students.', cond: a => a.employment === 'student' },
          { id: 'sc-retire', label: 'Pension statement', why: 'For retirees.', cond: a => a.employment === 'retired', review: true },
          { id: 'sc-unemployed', label: 'Explanation letter and sponsor documents', why: 'Discuss with your consultant.', cond: a => a.employment === 'unemployed', review: true }
        ] },
        { id: 'trip', name: 'Trip details', icon: 'calendar', items: [
          { id: 'sc-insurance', label: 'Travel medical insurance with at least €30,000 cover, valid across Schengen', why: 'Mandatory. Dreamspree can arrange a compliant policy.' },
          { id: 'sc-itin', label: 'Day-by-day itinerary showing the main destination', why: 'Apply at the state where you spend the most nights.' },
          { id: 'sc-flight', label: 'Round-trip flight reservation', why: 'Do not ticket before approval.' },
          { id: 'sc-hotel', label: 'Accommodation bookings for every night', why: 'Prepared by your consultant.' },
          { id: 'sc-invite', label: 'Host invitation and proof of residence', why: 'When staying with family or friends.', cond: a => a.purpose === 'family', review: true },
          { id: 'sc-biz', label: 'Business invitation and employer letter', why: 'For business visits.', cond: a => a.purpose === 'business', review: true },
          { id: 'sc-minor', label: 'Minor’s documents: birth certificate, parental consent, parents’ IDs', why: 'For travelers under 18.', cond: a => a.minors, review: true },
          { id: 'sc-biometrics', label: 'Biometrics appointment (fingerprints)', why: 'Required unless taken within the last 59 months.', cond: a => !a.visitedBefore }
        ] }
      ]
    }
  ]
};
