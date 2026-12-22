import { fmtPHP } from './format';

export const feeText = (fee: number | null) => (fee ? `${fmtPHP(fee)} service fee` : 'Fee quoted on request');

/* Two-letter codes for the country tiles. Countries added later in the CMS fall
   back to their initials. */
const CODES: Record<string, string> = {
  japan: 'JP', 'south-korea': 'KR', china: 'CN', taiwan: 'TW', 'hong-kong': 'HK', vietnam: 'VN', india: 'IN',
  'united-arab-emirates': 'AE', 'united-states': 'US', canada: 'CA', australia: 'AU', 'new-zealand': 'NZ',
  'united-kingdom': 'UK', ireland: 'IE', france: 'FR', italy: 'IT', switzerland: 'CH', germany: 'DE', spain: 'ES',
  netherlands: 'NL', austria: 'AT', belgium: 'BE', croatia: 'HR', czechia: 'CZ', denmark: 'DK', finland: 'FI',
  hungary: 'HU', malta: 'MT', norway: 'NO', sweden: 'SE', greece: 'GR', portugal: 'PT', poland: 'PL', iceland: 'IS',
};

export function countryCode(slug: string, title: string) {
  if (CODES[slug]) return CODES[slug];
  const words = title.replace(/\(.*?\)/g, '').split(/\s+/).filter(w => /^[A-Z]/.test(w));
  return (words.length > 1 ? words[0][0] + words[1][0] : title.slice(0, 2)).toUpperCase();
}

/**
 * A service name for the middle of a sentence. Visa names start with the country
 * ("Japan tourist visa"), so they are kept as they are; passport services are
 * ordinary words ("New passport" → "new passport").
 */
export const serviceInSentence = (name: string, kind: 'visa' | 'passport') =>
  kind === 'passport' ? name.charAt(0).toLowerCase() + name.slice(1) : name;

/** "a" or "an" before a word, by its sound: an Australia, a United States. */
export const article = (word: string) => (/^[aeio]/i.test(word) || /^u(?!ni|ru|ga|kr)/i.test(word) ? 'an' : 'a');
