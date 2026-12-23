/* CMS API responses → the website's types. */
import type {
  ApplicationForm, Company, CountryRef, Destination, ImageRef, Navigation, Photo, PopularCountry, Service, ServiceDetail, Story, StoryBlock,
  TravelPackage, VisaCategory, VisaService,
} from '@/types';
import { BLOCK_TYPES, type Action, type Block, type CmsPage } from './blocks';
import type {
  ApiApplicationForm, ApiBodyPage, ApiCountryCard, ApiDestination, ApiImage, ApiInnerPage, ApiPackage, ApiPopularCountry, ApiService,
  ApiServicePage, ApiSettings, ApiStory, ApiStreamBlock, ApiVisaCategory, ApiVisaService,
} from './types';

export function toPhoto(img: ApiImage | null | undefined, alt?: string): Photo | null {
  if (!img || !img.url) return null;
  return {
    src: img.url,
    srcSet: (img.srcset || []).map(s => ({ src: s.url, width: s.width })),
    width: img.width,
    height: img.height,
    alt: alt ?? img.alt ?? '',
    focus: img.focus,
  };
}

const isApiImage = (v: unknown): v is ApiImage =>
  !!v && typeof v === 'object' && 'url' in v && 'srcset' in v && Array.isArray((v as ApiImage).srcset);

/** Every photo anywhere inside a block value, mapped to the Photo shape. */
function withPhotos(v: unknown): unknown {
  if (isApiImage(v)) return toPhoto(v);
  if (Array.isArray(v)) return v.map(withPhotos);
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, withPhotos(x)]));
  return v;
}

/** Sections the website knows how to draw, in order; anything else is skipped. */
export function toBlocks(stream: ApiStreamBlock[] | undefined): Block[] {
  return (stream || [])
    .filter(b => BLOCK_TYPES.has(b.type))
    .map((b, i) => ({ type: b.type, id: b.id || `${b.type}-${i}`, value: withPhotos(b.value) }) as Block);
}

export function toPage(p: ApiBodyPage | ApiInnerPage): CmsPage {
  const inner = 'header_title' in p ? p : null;
  return {
    title: p.title,
    seoTitle: p.meta.seo_title || '',
    description: p.meta.search_description || '',
    header: inner ? {
      title: inner.header_title || p.title,
      accent: inner.header_accent || '',
      lede: inner.header_lede || '',
      image: toPhoto(inner.header_image, ''),
      style: inner.header_style === 'dark' ? 'dark' : 'light',
      badges: inner.header_badges || [],
      actions: (inner.header_actions || []) as Action[],
    } : null,
    body: toBlocks(p.body),
  };
}

/** The Visa page's popular destinations (older APIs send none). */
export const toPopular = (list: ApiPopularCountry[] | undefined): PopularCountry[] => (list || []).map(c => ({
  title: c.title, slug: c.slug, path: c.path, region: c.region, regionLabel: c.region_label,
  // The tile's own text names the country, so the photo needs no description
  photo: toPhoto(c.photo, ''),
  services: (c.services || []).map(s => ({ id: s.id, title: s.title, path: s.path, fee: s.fee, processing: s.processing, online: s.online })),
}));

const img = (i: ApiImage | null, alt?: string): ImageRef => toPhoto(i, alt) || '';

export const toDestination = (d: ApiDestination): Destination => ({
  id: d.id, airport: d.airport, name: d.name, country: d.country, type: d.type, region: d.region,
  tagline: d.tagline, blurb: d.blurb, image: img(d.image, ''), visa: d.visa, bestTime: d.best_time,
});

export const toService = (s: ApiService): Service => ({
  id: s.id as Service['id'], name: s.name, short: s.short, icon: s.icon, image: img(s.image, s.name), blurb: s.blurb, flow: s.flow,
});

export function toPackage(p: ApiPackage): TravelPackage {
  const d = p.destination;
  return {
    id: p.meta.slug,
    validUntil: p.valid_until || '',
    airport: p.airport,
    title: p.title,
    destinationId: d?.id || '',
    destination: d?.name || '',
    country: d?.country || '',
    type: d?.type || 'international',
    region: d?.region || '',
    category: p.category,
    duration: { days: p.days, nights: p.nights },
    priceFrom: p.price_from,
    childRate: p.child_rate,
    groupSize: p.group_size,
    images: p.gallery.map(g => toPhoto(g)).filter((g): g is Photo => !!g),
    summary: p.summary,
    highlights: p.highlights,
    inclusions: p.inclusions,
    exclusions: p.exclusions,
    itinerary: p.itinerary.map(x => ({ day: x.day, title: x.title, desc: x.description, items: x.items })),
    accommodation: p.accommodation,
    preparation: p.preparation,
    cancellation: p.cancellation,
    faqs: p.faqs.map(f => ({ q: f.question, a: f.answer })),
    departures: p.departures.map(x => (x.note ? { date: x.date, note: x.note } : { date: x.date })),
    visaNote: p.visa_note,
  };
}

/** "2026-10-01" → "October 2026" (guides show the month they were written). */
const monthYear = (iso: string | null) =>
  iso ? new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }) : '';

function toStoryBlock(b: ApiStory['body'][number]): StoryBlock | null {
  switch (b.type) {
    case 'text': return { type: 'text', html: b.value };
    case 'image': { const image = toPhoto(b.value); return image ? { type: 'image', image } : null; }
    case 'quote': return { type: 'quote', quote: b.value.quote, attribution: b.value.attribution || '' };
    case 'notice': return { type: 'notice', tone: b.value.tone, title: b.value.title || '', text: b.value.text };
    case 'related_packages': return { type: 'related_packages', ids: b.value.filter(x => !!x).map(x => x!.id) };
    default: return null;
  }
}

export const toStory = (s: ApiStory): Story => ({
  id: s.meta.slug,
  category: s.category,
  title: s.title,
  excerpt: s.excerpt,
  image: img(s.image, s.title),
  readTime: s.read_time,
  date: monthYear(s.published),
  body: s.body.map(toStoryBlock).filter((b): b is StoryBlock => !!b),
});

const fee = (v: number | null | undefined) => (typeof v === 'number' && v > 0 ? v : null);

const toCountryRef = (c: ApiCountryCard): CountryRef => ({
  title: c.title, slug: c.slug, path: c.path, region: c.region, regionLabel: c.region_label,
});

export const toVisaService = (v: ApiVisaService): VisaService => ({
  id: v.id, kind: v.kind, title: v.title, name: v.name, path: v.path, summary: v.summary, fee: fee(v.fee),
  processing: v.processing, validity: v.validity, online: !!v.online,
  country: v.country ? toCountryRef(v.country) : null, destinationId: v.destination || '',
});

export const toRequirements = (cats: ApiVisaCategory[]): VisaCategory[] => cats.map(c => ({
  id: c.key, name: c.name, icon: c.icon,
  items: c.items.map(i => ({ id: i.key, label: i.label, why: i.why || '', showWhen: i.show_when, review: !!i.review, upload: i.upload || '' })),
}));

export const toApplicationForm = (f: ApiApplicationForm): ApplicationForm => ({
  id: f.id, name: f.name, intro: f.intro, declaration: f.declaration,
  sections: f.sections.map(s => ({
    key: s.key, title: s.title, intro: s.intro,
    questions: s.fields.map(q => ({
      key: q.key, label: q.label, kind: q.kind, required: !!q.required, help: q.help || '', options: q.options || [],
      full: q.width === 'full' || q.kind === 'textarea' || q.kind === 'checkboxes', showIf: q.show_if || null,
    })),
  })),
});

/** "Tourist visa" under Japan reads "Japan tourist visa". */
export const serviceName = (title: string, country?: string | null) =>
  country ? `${country} ${title.charAt(0).toLowerCase()}${title.slice(1)}` : title;

export function toServiceDetail(p: ApiServicePage): ServiceDetail {
  const kind = p.meta.type === 'cms.PassportServicePage' ? 'passport' : 'visa';
  const c = p.country;
  const path = p.meta.html_url ? new URL(p.meta.html_url).pathname.replace(/\/+$/, '') : '';
  return {
    pageId: p.id, kind, title: p.title, name: serviceName(p.title, c?.title), path,
    summary: p.summary, fee: fee(p.service_fee), governmentFee: p.government_fee || '', processing: p.processing || '',
    validity: p.validity || '', requirements: toRequirements(p.requirements || []),
    steps: p.how_to_apply || [], notes: p.notes || [], faqs: p.faqs || [],
    form: p.application_form ? toApplicationForm(p.application_form) : null,
    online: !!p.online && !!p.application_form,
    country: c ? { ...toCountryRef(c), destinationId: c.destination || '', photo: toPhoto(c.photo, '') } : null,
    seoTitle: p.meta.seo_title || '', description: p.meta.search_description || p.summary,
  };
}

export const toCompany = (c: ApiSettings['company']): Company => ({
  name: c.name, founded: c.founded, phones: c.phones, email: c.email, address: c.address, hours: c.office_hours,
  facebook: c.facebook_url, footerBlurb: c.footer_blurb, footerNote: c.footer_note,
});

export const toNavigation = (n: ApiSettings['navigation']): Navigation => ({ header: n.header, footer: n.footer });
