/* Mock data ported verbatim from the static prototype (js/data.js).
   ALL PRICES, DATES, SEATS AND POLICIES ARE ILLUSTRATIVE SAMPLE DATA. */
import type { Campaign } from '@/types';

/* ---------- Hero campaigns (homepage carousel) ----------
   The brand slide is the first slide of the hero (HeroCarousel). Every entry below becomes an
   extra slide, in this order. To run a campaign, add an object here: no layout
   changes needed. Prices are SAMPLE DATA, labelled as such on the slide.
   Fields: id, label (short tab name), eyebrow, title + accent (headline), lede,
   image (Unsplash ID), alt, priceFrom (optional), primary {label, href},
   secondary {label, href} OR {label, enquiry: {service, destination, title, message}} */
export const heroIntervalMs = 7000;
export const campaigns: Campaign[] = [
  {
    id: 'sakura-2027', label: 'Sakura 2027',
    eyebrow: 'Spring 2027 · Sample campaign',
    title: 'Cherry blossom season,', accent: 'sorted.',
    lede: 'Tokyo, Hakone and Kyoto at peak bloom, with your Japan visa handled by a consultant from checklist to approval.',
    image: '1524413840807-0c3cb6fa808d', alt: 'Cherry blossoms lit up along a canal in Tokyo at night',
    priceFrom: 78900,
    primary: { label: 'View the Japan package', href: '/packages/jp-golden-route' },
    secondary: { label: 'Check visa readiness', href: '/visa?dest=japan' }
  },
  {
    id: 'island-summer-2027', label: 'Island summer',
    eyebrow: 'Summer 2027 · Sample campaign',
    title: 'Island escapes for', accent: 'the long weekend.',
    lede: 'Boracay, Palawan, Siargao, Cebu and Bohol, with flights, transfers and island hopping arranged in one booking.',
    image: '1559494007-9f5847c49d94', alt: 'Sunset over a quiet tropical beach',
    priceFrom: 13900,
    primary: { label: 'See island packages', href: '/explore?type=domestic' },
    secondary: { label: 'Ask about group rates', enquiry: { service: 'tours', destination: 'Multiple / undecided', title: 'Group rates for an island trip', message: 'We are a group interested in a summer island trip. Please send group options.' } }
  },
  {
    id: 'family-hk', label: 'Family trip',
    eyebrow: 'School break · Sample campaign',
    title: 'Hong Kong Disneyland,', accent: 'all planned.',
    lede: 'Disneyland, Victoria Peak and dim sum, two hours from Manila. Visa-free for short visits on a Philippine passport.',
    image: '1536599018102-9f803c140fc1', alt: 'Hong Kong skyline at dusk seen from Victoria Peak',
    priceFrom: 36900,
    primary: { label: 'View the family package', href: '/packages/hk-disney-family' },
    secondary: { label: 'Plan with a consultant', enquiry: { service: 'tours', destination: 'Hong Kong', title: 'Plan a Hong Kong family trip', message: 'We are a family planning a Hong Kong Disneyland trip.' } }
  }
];
