/* Mock data ported verbatim from the static prototype (js/data.js).
   ALL PRICES, DATES, SEATS AND POLICIES ARE ILLUSTRATIVE SAMPLE DATA. */
import type { Faq, TravelPackage } from '@/types';

const POLICY_INTL = 'Sample policy: a deposit reserves your slot and is refundable less supplier costs up to 45 days before departure. Within 45 days, cancellations are subject to airline and hotel terms. Visa refusals are handled case by case; ask your consultant about the visa-refusal option before booking.';
const POLICY_DOM = 'Sample policy: a deposit reserves your slot and is refundable less supplier costs up to 21 days before departure. Within 21 days, cancellations are subject to airline, ferry and resort terms. Weather cancellations by the Coast Guard are rebooked free of charge.';

const FAQ_INTL: Faq[] = [
  { q: 'Is airfare included?', a: 'Yes, unless the package says “land only”. Fares are quoted economy class from Manila and firm up when you confirm your dates.' },
  { q: 'Can Dreamspree handle my visa?', a: 'Yes. Your consultant prepares the checklist, reviews your documents and books the application appointment. Run the Visa Readiness Checker for an early view of what you will need.' },
  { q: 'Can we customise the itinerary?', a: 'Absolutely. Every package is a starting point. Tell your consultant what to add or drop and you will get a revised quotation.' },
  { q: 'What if we are a group?', a: 'Groups of 10 or more get a dedicated coordinator and adjusted group pricing. Request a quotation with your headcount.' }
];
const FAQ_DOM: Faq[] = [
  { q: 'Are flights included?', a: 'Yes, round-trip domestic flights from Manila are part of this package unless marked “land only”.' },
  { q: 'What happens if the weather turns?', a: 'Island hopping follows Coast Guard advisories. If a boat day is cancelled, we rebook it or refund the activity portion.' },
  { q: 'Can we add extra nights?', a: 'Yes. Extra nights at the same resort are quoted by your consultant.' },
  { q: 'Is this good for families?', a: 'Most domestic packages are family friendly. Mention children’s ages and your consultant will adjust activities and pricing.' }
];

/* ---------- Packages ----------
   Every package needs a priceFrom (per adult, PHP, sample). Trips that do not fit
   a package are handled by the Custom Trip and quotation request flows instead.
   validUntil is the last date the package can depart (sample). Departures after it
   are hidden, and custom dates cannot go past it. Each departure ends after
   duration.nights, so the site shows it as a date range.
   airport is the arrival airport used to pre-fill flight requests. */
export const packages: TravelPackage[] = [
  {
    id: 'jp-golden-route', validUntil: '2027-11-30', airport: 'NRT', title: 'Tokyo, Hakone & Kyoto: The Golden Route', destinationId: 'japan', destination: 'Japan', country: 'Japan', type: 'international', region: 'East Asia',
    category: 'Culture', duration: { days: 6, nights: 5 }, priceFrom: 78900, childRate: 0.85, groupSize: 'Private, 2 to 12 travelers',
    images: ['1526481280693-3bfa7568e0f3', '1493976040374-85c8e12f0c0e', '1549693578-d683be217e58', '1578469645742-46cae010e5d4', '1492571350019-22de08371fd3'],
    summary: 'The classic first Japan trip, done properly: two nights in Tokyo, a Fuji-view onsen night in Hakone and two nights in Kyoto, linked by the Shinkansen.',
    highlights: ['Shibuya Crossing and teamLab Planets', 'Lake Ashi cruise with Mt Fuji views', 'Ryokan stay with kaiseki dinner', 'Fushimi Inari before the crowds', 'Reserved Shinkansen seats'],
    inclusions: ['Round-trip economy airfare Manila–Tokyo / Osaka–Manila', '5 nights accommodation (4-star hotels + 1 ryokan)', 'Daily breakfast and one kaiseki dinner', 'Shinkansen tickets Tokyo–Odawara and Odawara–Kyoto', 'Hakone Free Pass', 'Private airport transfers', 'Visa application assistance and appointment booking', 'Travel insurance (basic plan)'],
    exclusions: ['Japan visa fee', 'Lunches and most dinners', 'Attraction tickets not listed', 'Personal expenses and tips', 'Travel tax and terminal fees'],
    itinerary: [
      { day: 1, title: 'Arrive Tokyo', desc: 'Private transfer to your Shinjuku hotel. Evening walk through Omoide Yokocho for your first yakitori.', items: ['Flight MNL–NRT (sample morning departure)', 'Hotel check-in from 3 PM', 'Shinjuku orientation walk'] },
      { day: 2, title: 'Tokyo east and west', desc: 'Meiji Shrine and Harajuku in the morning, Shibuya Crossing at golden hour and teamLab Planets after dark.', items: ['Meiji Jingu and Takeshita Street', 'Shibuya Sky (optional)', 'teamLab Planets timed entry'] },
      { day: 3, title: 'Hakone onsen night', desc: 'Romancecar to Hakone, the ropeway over Owakudani, a Lake Ashi cruise and a ryokan night with kaiseki dinner.', items: ['Hakone Free Pass activated', 'Lake Ashi sightseeing cruise', 'Kaiseki dinner and private onsen slot'] },
      { day: 4, title: 'Shinkansen to Kyoto', desc: 'Reserved seats to Kyoto by noon. Afternoon in Gion and Higashiyama, dinner along Pontocho alley.', items: ['Shinkansen Odawara–Kyoto', 'Kiyomizu-dera and Sannenzaka', 'Gion evening walk'] },
      { day: 5, title: 'Fushimi Inari and Arashiyama', desc: 'An early start up the torii gates, then the bamboo grove and Tenryu-ji. Free evening.', items: ['Fushimi Inari at sunrise', 'Arashiyama bamboo grove', 'Nishiki Market lunch'] },
      { day: 6, title: 'Depart from Osaka', desc: 'Transfer to Kansai Airport for your flight home.', items: ['Private transfer KIX', 'Flight KIX–MNL'] }
    ],
    accommodation: 'Sample hotels: Hotel Gracery Shinjuku or similar (Tokyo), Hakone Yunohana Prince or similar ryokan (Hakone), Mitsui Garden Kyoto Shijo or similar (Kyoto). Final hotels confirmed on booking.',
    preparation: ['Japan tourist visa: allow 4 to 6 weeks for appointment and processing', 'Passport valid for at least 6 months beyond travel', 'Suica or Pasmo card set up on your phone before arrival', 'Layers: Kyoto mornings are cool even in spring'],
    cancellation: POLICY_INTL, faqs: FAQ_INTL,
    departures: [{ date: '2027-03-18', note: 'Cherry-blossom window' }, { date: '2027-04-08', note: 'Late sakura' }, { date: '2027-10-21', note: 'Early autumn colours' }, { date: '2027-11-18', note: 'Peak autumn' }],
    visaNote: 'Visa required. Dreamspree prepares your checklist and books the appointment.'
  },
  {
    id: 'jp-osaka-family', validUntil: '2027-12-31', airport: 'KIX', title: 'Osaka, Nara & Universal Studios Family Break', destinationId: 'japan', destination: 'Japan', country: 'Japan', type: 'international', region: 'East Asia',
    category: 'Family', duration: { days: 5, nights: 4 }, priceFrom: 64500, childRate: 0.8, groupSize: 'Private, 2 to 10 travelers',
    images: ['1590559899731-a382839e5549', '1578637387939-43c525550085', '1493780474015-ba834fd0ce2f', '1524413840807-0c3cb6fa808d'],
    summary: 'A relaxed, kid-paced Kansai trip: Universal Studios with Express Passes, deer feeding in Nara, Osaka Castle and a day trip to Kyoto.',
    highlights: ['Universal Studios Japan with Express Pass', 'Nara Park deer and Todai-ji', 'Dotonbori street food night', 'Kyoto day trip by train', 'Family rooms throughout'],
    inclusions: ['Round-trip economy airfare Manila–Osaka', '4 nights family rooms at a 4-star hotel near Namba', 'Daily breakfast', 'Universal Studios 1-day ticket with Express Pass 4', 'Kansai Thru Pass (2 days)', 'Private airport transfers', 'Visa application assistance for the whole family', 'Travel insurance (basic plan)'],
    exclusions: ['Japan visa fees', 'Lunches and dinners', 'Osaka Castle and other entrance fees', 'Personal expenses', 'Travel tax and terminal fees'],
    itinerary: [
      { day: 1, title: 'Arrive Osaka', desc: 'Transfer to Namba. Dotonbori for takoyaki and the Glico sign.', items: ['Flight MNL–KIX', 'Dotonbori evening walk'] },
      { day: 2, title: 'Universal Studios Japan', desc: 'A full park day with Express Passes for Super Nintendo World and the Wizarding World.', items: ['Express Pass 4 timed entries', 'Park open to close'] },
      { day: 3, title: 'Nara day trip', desc: 'Feed the deer in Nara Park, see the Great Buddha and return for a free evening.', items: ['Kintetsu train to Nara', 'Todai-ji and Kasuga Taisha'] },
      { day: 4, title: 'Kyoto highlights', desc: 'Kinkaku-ji, the Arashiyama bamboo grove and a kimono photo stop in Gion.', items: ['Kinkaku-ji', 'Arashiyama monkey park (optional)', 'Gion walk'] },
      { day: 5, title: 'Osaka Castle and departure', desc: 'Morning at Osaka Castle park before your transfer to the airport.', items: ['Osaka Castle', 'Transfer to KIX', 'Flight KIX–MNL'] }
    ],
    accommodation: 'Sample hotel: Cross Hotel Osaka or similar, family quad rooms. Final hotel confirmed on booking.',
    preparation: ['Visa applications for each family member, including children', 'Stroller-friendly routes are flagged in your itinerary', 'Book Express Passes at least 3 weeks ahead in peak season'],
    cancellation: POLICY_INTL, faqs: FAQ_INTL,
    departures: [{ date: '2027-04-01', note: 'Holy Week break' }, { date: '2027-05-13', note: 'Summer break' }, { date: '2027-12-20', note: 'Christmas lights' }],
    visaNote: 'Visa required for every traveler, including children.'
  },
  {
    id: 'kr-seoul-nami', validUntil: '2027-12-15', airport: 'ICN', title: 'Seoul City & Nami Island Escape', destinationId: 'south-korea', destination: 'South Korea', country: 'South Korea', type: 'international', region: 'East Asia',
    category: 'Culture', duration: { days: 5, nights: 4 }, priceFrom: 42900, childRate: 0.85, groupSize: 'Join-in, up to 20 travelers',
    images: ['1538669715315-155098f0fb1d', '1583833008338-31a6657917ab', '1517154421773-0529f29ea451', '1548115184-bc6544d06a58', '1534274867514-d5b47ef89ed7'],
    summary: 'Palaces, markets and a hanbok morning in Seoul, plus a full-day trip to Nami Island and the Garden of Morning Calm.',
    highlights: ['Gyeongbokgung in hanbok', 'Nami Island and Petite France', 'Myeongdong street food crawl', 'N Seoul Tower at sunset', 'Hongdae free evening'],
    inclusions: ['Round-trip economy airfare Manila–Seoul', '4 nights at a 4-star hotel in Myeongdong', 'Daily breakfast', 'Nami Island day tour with transport and entrance', 'Hanbok rental (2 hours)', 'T-money card with starter credit', 'Shared airport transfers', 'Korea visa assistance', 'Travel insurance (basic plan)'],
    exclusions: ['Korea visa fee', 'Most meals', 'N Seoul Tower cable car and observatory', 'Personal expenses', 'Travel tax and terminal fees'],
    itinerary: [
      { day: 1, title: 'Arrive Seoul', desc: 'Transfer to Myeongdong and a street-food evening.', items: ['Flight MNL–ICN', 'Myeongdong night market'] },
      { day: 2, title: 'Palaces and Bukchon', desc: 'Gyeongbokgung changing of the guard in hanbok, Bukchon Hanok Village and Insadong tea.', items: ['Hanbok rental', 'Gyeongbokgung', 'Bukchon and Insadong'] },
      { day: 3, title: 'Nami Island day trip', desc: 'Ferry to Nami Island, lunch, then Petite France and the Garden of Morning Calm.', items: ['Coach departs 8 AM', 'Nami Island ferry', 'Garden of Morning Calm'] },
      { day: 4, title: 'Namsan and Hongdae', desc: 'N Seoul Tower at sunset, then a free night in Hongdae.', items: ['Namsan cable car', 'Hongdae free evening'] },
      { day: 5, title: 'Depart', desc: 'Last-minute shopping in Myeongdong before the airport transfer.', items: ['Transfer to ICN', 'Flight ICN–MNL'] }
    ],
    accommodation: 'Sample hotel: Nine Tree Premier Myeongdong II or similar. Final hotel confirmed on booking.',
    preparation: ['Korea visa: allow 3 to 5 weeks; bank certificate and ITR usually required', 'Download Naver Map; Google Maps is limited in Korea', 'K-ETA is not required with a valid visa'],
    cancellation: POLICY_INTL, faqs: FAQ_INTL,
    departures: [{ date: '2027-04-09', note: 'Spring blossoms' }, { date: '2027-10-15', note: 'Autumn foliage' }, { date: '2027-12-03', note: 'First snow season' }],
    visaNote: 'Visa required. Group visa processing available for 5 or more travelers.'
  },
  {
    id: 'tw-taipei-jiufen', validUntil: '2027-11-30', airport: 'TPE', title: 'Taipei, Jiufen & Night Markets', destinationId: 'taiwan', destination: 'Taiwan', country: 'Taiwan', type: 'international', region: 'East Asia',
    category: 'Leisure', duration: { days: 4, nights: 3 }, priceFrom: 32900, childRate: 0.85, groupSize: 'Private, 2 to 8 travelers',
    images: ['1470004914212-05527e49370b', '1508248467877-aec1b08de376', '1552993873-0dd1110e025f', '1598935898639-81586f7d2129'],
    summary: 'A long-weekend Taipei trip: Taipei 101, a Jiufen and Shifen day with sky lanterns, and nightly market crawls.',
    highlights: ['Taipei 101 observatory', 'Jiufen old street at dusk', 'Shifen sky lantern', 'Raohe and Shilin night markets', 'Beitou hot springs (optional)'],
    inclusions: ['Round-trip economy airfare Manila–Taipei', '3 nights at a 3-star boutique hotel in Ximending', 'Daily breakfast', 'Jiufen, Shifen and Yehliu day tour', 'Taipei 101 observatory ticket', 'EasyCard with starter credit', 'Shared airport transfers', 'Entry requirement guidance', 'Travel insurance (basic plan)'],
    exclusions: ['Meals not listed', 'Beitou hot spring entry', 'Personal expenses', 'Travel tax and terminal fees'],
    itinerary: [
      { day: 1, title: 'Arrive Taipei', desc: 'Transfer to Ximending, Longshan Temple, then Raohe Night Market.', items: ['Flight MNL–TPE', 'Raohe Night Market'] },
      { day: 2, title: 'Yehliu, Shifen and Jiufen', desc: 'Queen’s Head at Yehliu, a sky lantern in Shifen and Jiufen’s tea houses at dusk.', items: ['Day tour 8 AM–8 PM', 'Shifen lantern included'] },
      { day: 3, title: 'Taipei city day', desc: 'Chiang Kai-shek Memorial, Taipei 101 observatory and Shilin Night Market.', items: ['CKS Memorial Hall', 'Taipei 101', 'Shilin Night Market'] },
      { day: 4, title: 'Depart', desc: 'Free morning in Ximending before your transfer.', items: ['Transfer to TPE', 'Flight TPE–MNL'] }
    ],
    accommodation: 'Sample hotel: Cho Hotel Ximending or similar. Final hotel confirmed on booking.',
    preparation: ['Confirm current Taiwan entry rules for Philippine passport holders before booking; your consultant checks the latest advisory', 'Passport valid for 6 months', 'Light rain jacket: Jiufen is often misty'],
    cancellation: POLICY_INTL, faqs: FAQ_INTL,
    departures: [{ date: '2027-02-12', note: 'Lantern Festival period' }, { date: '2027-06-11', note: 'Independence Day long weekend' }, { date: '2027-11-26', note: 'Cool season' }],
    visaNote: 'Entry rules change. Your consultant confirms whether a visa or travel authorisation applies to your dates.'
  },
  {
    id: 'hk-disney-family', validUntil: '2027-12-31', airport: 'HKG', title: 'Hong Kong Disneyland & City Lights', destinationId: 'hong-kong', destination: 'Hong Kong', country: 'Hong Kong SAR', type: 'international', region: 'East Asia',
    category: 'Family', duration: { days: 4, nights: 3 }, priceFrom: 36900, childRate: 0.8, groupSize: 'Private, 2 to 10 travelers',
    images: ['1536599018102-9f803c140fc1', '1507941097613-9f2157b69235', '1583417319070-4a69db38a482'],
    summary: 'The easiest first international trip for families: a full Disneyland day, Victoria Peak, the Star Ferry and a dim sum lunch, two hours from Manila.',
    highlights: ['Hong Kong Disneyland 1-day ticket', 'Peak Tram and Sky Terrace', 'Star Ferry crossing', 'Symphony of Lights', 'Dim sum lunch included'],
    inclusions: ['Round-trip economy airfare Manila–Hong Kong', '3 nights at a 4-star hotel in Tsim Sha Tsui', 'Daily breakfast', 'Disneyland 1-day ticket', 'Peak Tram Sky Pass', 'Octopus card with starter credit', 'Private airport transfers', 'Travel insurance (basic plan)'],
    exclusions: ['Meals not listed', 'Ngong Ping cable car (optional add-on)', 'Personal expenses', 'Travel tax and terminal fees'],
    itinerary: [
      { day: 1, title: 'Arrive Hong Kong', desc: 'Transfer to Tsim Sha Tsui. Evening Symphony of Lights from the harbourfront.', items: ['Flight MNL–HKG', 'Avenue of Stars'] },
      { day: 2, title: 'Disneyland', desc: 'Open-to-close park day with the fireworks finale.', items: ['MTR to Disneyland Resort', 'Park ticket included'] },
      { day: 3, title: 'Peak, ferry and dim sum', desc: 'Peak Tram and Sky Terrace, Star Ferry to Central, dim sum lunch, Temple Street night market.', items: ['Peak Tram Sky Pass', 'Dim sum lunch', 'Temple Street'] },
      { day: 4, title: 'Depart', desc: 'Free morning before your transfer.', items: ['Transfer to HKG', 'Flight HKG–MNL'] }
    ],
    accommodation: 'Sample hotel: Hotel Panorama by Rhombus or similar, family rooms. Final hotel confirmed on booking.',
    preparation: ['Philippine passport holders can enter visa-free for short stays; confirm current rules before travel', 'Pre-register the Disneyland date on the park app', 'Octopus cards work on nearly all transport'],
    cancellation: POLICY_INTL, faqs: FAQ_INTL,
    departures: [{ date: '2027-03-26', note: 'Holy Week break' }, { date: '2027-05-20', note: 'Summer break' }, { date: '2027-10-29', note: 'Halloween at the park' }, { date: '2027-12-17', note: 'Christmas at the park' }],
    visaNote: 'Visa-free for short visits on a Philippine passport. Your consultant confirms the latest entry rules.'
  },
  {
    id: 'vn-hanoi-halong', validUntil: '2027-11-30', airport: 'HAN', title: 'Hanoi & Ha Long Bay Overnight Cruise', destinationId: 'vietnam', destination: 'Vietnam', country: 'Vietnam', type: 'international', region: 'Southeast Asia',
    category: 'Adventure', duration: { days: 5, nights: 4 }, priceFrom: 38900, childRate: 0.85, groupSize: 'Join-in, up to 16 travelers',
    images: ['1528127269322-539801943592', '1555921015-5532091f6026', '1557750255-c76072a7aad1'],
    summary: 'Hanoi’s Old Quarter and egg coffee, a Ninh Binh boat day through limestone karsts and a night on a Ha Long Bay cruise.',
    highlights: ['Overnight Ha Long Bay cruise with cabin', 'Ninh Binh sampan ride at Trang An', 'Hanoi street-food tour', 'Train Street coffee', 'Visa-free entry for Filipinos'],
    inclusions: ['Round-trip economy airfare Manila–Hanoi', '3 nights at a 3-star hotel in the Old Quarter', '1 night overnight cruise with cabin and all cruise meals', 'Daily breakfast', 'Ninh Binh day tour with lunch', 'Hanoi street-food walking tour', 'Shared airport transfers', 'Travel insurance (basic plan)'],
    exclusions: ['Meals not listed', 'Kayak rental on the cruise', 'Personal expenses', 'Travel tax and terminal fees'],
    itinerary: [
      { day: 1, title: 'Arrive Hanoi', desc: 'Old Quarter check-in and an evening street-food tour.', items: ['Flight MNL–HAN', 'Street-food tour 6 PM'] },
      { day: 2, title: 'Ninh Binh', desc: 'Trang An boat ride, Mua Cave viewpoint and Bai Dinh Pagoda.', items: ['Day tour with lunch', 'Trang An sampan'] },
      { day: 3, title: 'Ha Long Bay cruise', desc: 'Coach to the bay, embark at noon, cave visit, sunset deck and a cooking demo.', items: ['Cruise embarkation 12 PM', 'Sung Sot Cave', 'Onboard dinner'] },
      { day: 4, title: 'Tai chi sunrise and back to Hanoi', desc: 'Sunrise tai chi, brunch cruise back and a free Hanoi evening.', items: ['Disembark 11 AM', 'Train Street coffee'] },
      { day: 5, title: 'Depart', desc: 'Transfer to the airport.', items: ['Transfer to HAN', 'Flight HAN–MNL'] }
    ],
    accommodation: 'Sample hotel: La Siesta Classic Ma May or similar (Hanoi); Athena Elegance Cruise or similar (Ha Long). Final suppliers confirmed on booking.',
    preparation: ['Visa-free for Philippine passport holders for short stays; confirm current rules', 'Bring a light jacket for the bay at night from November to February', 'Carry small VND notes for street food'],
    cancellation: POLICY_INTL, faqs: FAQ_INTL,
    departures: [{ date: '2027-01-22', note: 'Cool season' }, { date: '2027-03-12', note: 'Spring' }, { date: '2027-11-05', note: 'Best bay visibility' }],
    visaNote: 'Visa-free for short visits on a Philippine passport.'
  },
  {
    id: 'vn-danang-hoian', validUntil: '2027-09-30', airport: 'DAD', title: 'Da Nang, Ba Na Hills & Hoi An', destinationId: 'vietnam', destination: 'Vietnam', country: 'Vietnam', type: 'international', region: 'Southeast Asia',
    category: 'Leisure', duration: { days: 4, nights: 3 }, priceFrom: 34900, childRate: 0.85, groupSize: 'Private, 2 to 8 travelers',
    images: ['1559592413-7cec4d0cae2b', '1555921015-5532091f6026', '1528127269322-539801943592'],
    summary: 'Golden Bridge at Ba Na Hills, My Khe beach afternoons and lantern-lit evenings in Hoi An’s ancient town.',
    highlights: ['Golden Bridge and Ba Na Hills cable car', 'Hoi An lantern boat ride', 'Marble Mountains', 'My Khe Beach stay', 'Tailor-made clothing stop'],
    inclusions: ['Round-trip economy airfare Manila–Da Nang', '3 nights at a 4-star beachfront hotel', 'Daily breakfast', 'Ba Na Hills ticket with cable car', 'Hoi An evening tour with lantern boat', 'Private airport transfers', 'Travel insurance (basic plan)'],
    exclusions: ['Meals not listed', 'Tailoring costs', 'Personal expenses', 'Travel tax and terminal fees'],
    itinerary: [
      { day: 1, title: 'Arrive Da Nang', desc: 'Beach check-in and a seafood dinner on the strip.', items: ['Flight MNL–DAD', 'My Khe Beach'] },
      { day: 2, title: 'Ba Na Hills', desc: 'Cable car up to the Golden Bridge, French Village and Fantasy Park.', items: ['Ba Na Hills full day'] },
      { day: 3, title: 'Marble Mountains and Hoi An', desc: 'Marble Mountains caves in the morning, Hoi An old town and lanterns at night.', items: ['Marble Mountains', 'Hoi An lantern boat'] },
      { day: 4, title: 'Depart', desc: 'Beach morning and transfer to the airport.', items: ['Transfer to DAD', 'Flight DAD–MNL'] }
    ],
    accommodation: 'Sample hotel: Sala Danang Beach Hotel or similar. Final hotel confirmed on booking.',
    preparation: ['Visa-free for short Filipino visits; confirm current rules', 'Hoi An tailors need 24 to 48 hours; visit on Day 2 evening if you want a fitting'],
    cancellation: POLICY_INTL, faqs: FAQ_INTL,
    departures: [{ date: '2027-02-26', note: 'Dry season' }, { date: '2027-04-23', note: 'Beach season' }, { date: '2027-08-13', note: 'Peak sunshine' }],
    visaNote: 'Visa-free for short visits on a Philippine passport.'
  },
  {
    id: 'ph-boracay-sunset', validUntil: '2027-05-31', airport: 'MPH', title: 'Boracay White Beach & Sunset Sail', destinationId: 'boracay', destination: 'Boracay', country: 'Philippines', type: 'domestic', region: 'Visayas',
    category: 'Leisure', duration: { days: 3, nights: 2 }, priceFrom: 13900, childRate: 0.8, groupSize: 'Private, 2 to 20 travelers',
    images: ['1519046904884-53103b34b206', '1509233725247-49e657c54213', '1559494007-9f5847c49d94', '1468413253725-0d5181091126'],
    summary: 'A quick reset on White Beach with a paraw sunset sail, island hopping to Puka Beach and nothing else on the schedule.',
    highlights: ['Paraw sunset sail', 'Island hopping with Puka Beach', 'Station 2 beachfront stay', 'Helmet diving (optional)', 'Buffet dinner on the beach'],
    inclusions: ['Round-trip flights Manila–Caticlan', 'Land and boat transfers to the resort', '2 nights beachfront resort, daily breakfast', 'Island hopping with lunch', 'Paraw sunset sail', 'Environmental and terminal fees'],
    exclusions: ['Meals not listed', 'Water sports', 'Personal expenses'],
    itinerary: [
      { day: 1, title: 'Arrive and sunset sail', desc: 'Morning flight, resort check-in and a paraw sail at 5 PM.', items: ['Flight MNL–MPH', 'Paraw sunset sail'] },
      { day: 2, title: 'Island hopping', desc: 'Puka Beach, Crystal Cove snorkelling and a boat lunch.', items: ['Island hopping 9 AM–3 PM', 'Free evening at D’Mall'] },
      { day: 3, title: 'Depart', desc: 'Beach morning and transfer to Caticlan.', items: ['Flight MPH–MNL'] }
    ],
    accommodation: 'Sample resort: Henann Regency or similar, Station 2. Final resort confirmed on booking.',
    preparation: ['Bring reef-safe sunscreen; some areas require it', 'Boracay tourist registration is handled by your consultant', 'Pack a dry bag for island hopping'],
    cancellation: POLICY_DOM, faqs: FAQ_DOM,
    departures: [{ date: '2026-12-11', note: 'Dry season starts' }, { date: '2027-02-19', note: 'Peak season' }, { date: '2027-04-30', note: 'Summer' }],
    visaNote: 'No visa required.'
  },
  {
    id: 'ph-elnido-lagoons', validUntil: '2027-05-31', airport: 'ENI', title: 'El Nido Lagoons & Island Hopping', destinationId: 'palawan', destination: 'Palawan', country: 'Philippines', type: 'domestic', region: 'Mimaropa',
    category: 'Adventure', duration: { days: 4, nights: 3 }, priceFrom: 24900, childRate: 0.8, groupSize: 'Private, 2 to 12 travelers',
    images: ['1518509562904-e7ef99cdcc86', '1551918120-9739cb430c6d', '1516690561799-46d8f74f9abf', '1506929562872-bb421503ef21', '1552465011-b4e21bf6e79a'],
    summary: 'Tours A and C by private boat, a Nacpan Beach afternoon and three nights in a resort on Corong-Corong bay.',
    highlights: ['Big and Small Lagoon by kayak', 'Secret Beach and Hidden Beach', 'Nacpan Beach sunset', 'Private boat for your group', 'Direct flight to El Nido'],
    inclusions: ['Round-trip flights Manila–El Nido', 'Airport–resort transfers', '3 nights resort, daily breakfast', 'Island hopping Tour A and Tour C by private boat with lunch', 'Kayak rental for the lagoons', 'Environmental and eco-tourism fees'],
    exclusions: ['Meals not listed', 'Nacpan tricycle (shared, inexpensive)', 'Personal expenses'],
    itinerary: [
      { day: 1, title: 'Arrive El Nido', desc: 'Direct flight, resort check-in and sunset at Las Cabañas.', items: ['Flight MNL–ENI', 'Las Cabañas sunset'] },
      { day: 2, title: 'Tour A: the lagoons', desc: 'Big Lagoon, Small Lagoon, Secret Lagoon, Shimizu Island and 7 Commandos.', items: ['Private boat 8 AM', 'Kayaks included', 'Beach lunch'] },
      { day: 3, title: 'Tour C: hidden beaches', desc: 'Helicopter Island, Matinloc Shrine, Secret Beach and Hidden Beach.', items: ['Private boat 8 AM', 'Snorkelling gear'] },
      { day: 4, title: 'Nacpan and depart', desc: 'Nacpan Beach morning then transfer to the airport.', items: ['Flight ENI–MNL'] }
    ],
    accommodation: 'Sample resort: Cadlao Resort or similar, Corong-Corong. Final resort confirmed on booking.',
    preparation: ['Island hopping is weather-dependent; keep Day 4 flexible', 'Bring reef-safe sunscreen and water shoes', 'Cash: ATMs in town are unreliable'],
    cancellation: POLICY_DOM, faqs: FAQ_DOM,
    departures: [{ date: '2027-01-15', note: 'Calm seas' }, { date: '2027-03-05', note: 'Peak visibility' }, { date: '2027-05-07', note: 'Summer' }],
    visaNote: 'No visa required.'
  },
  {
    id: 'ph-coron-wrecks', validUntil: '2027-05-31', airport: 'USU', title: 'Coron Lakes, Wrecks & Hot Springs', destinationId: 'palawan', destination: 'Palawan', country: 'Philippines', type: 'domestic', region: 'Mimaropa',
    category: 'Adventure', duration: { days: 3, nights: 2 }, priceFrom: 16900, childRate: 0.8, groupSize: 'Join-in, up to 12 travelers',
    images: ['1551918120-9739cb430c6d', '1518509562904-e7ef99cdcc86', '1530053969600-caed2596d242', '1551244072-5d12893278ab'],
    summary: 'Kayangan Lake, Twin Lagoon, the Skeleton Wreck snorkel and a soak in Maquinit Hot Springs on the way back.',
    highlights: ['Kayangan Lake viewpoint', 'Twin Lagoon swim-through', 'Skeleton Wreck snorkel', 'Maquinit Hot Springs', 'Mt Tapyas sunset'],
    inclusions: ['Round-trip flights Manila–Busuanga', 'Van transfers to Coron town', '2 nights hotel in Coron town, daily breakfast', 'Coron Island Ultimate tour with lunch', 'Maquinit Hot Springs entrance', 'Environmental fees'],
    exclusions: ['Meals not listed', 'Scuba diving (quoted separately)', 'Personal expenses'],
    itinerary: [
      { day: 1, title: 'Arrive Coron', desc: 'Transfer to town, Mt Tapyas steps for sunset and Maquinit Hot Springs after dark.', items: ['Flight MNL–USU', 'Mt Tapyas', 'Maquinit Hot Springs'] },
      { day: 2, title: 'Coron Island Ultimate', desc: 'Kayangan Lake, Twin Lagoon, Skeleton Wreck, Siete Pecados and CYC Beach.', items: ['Boat 8 AM–5 PM', 'Lunch on the boat'] },
      { day: 3, title: 'Depart', desc: 'Free morning, transfer to Busuanga airport.', items: ['Flight USU–MNL'] }
    ],
    accommodation: 'Sample hotel: Two Seasons Coron Bayside or similar. Final hotel confirmed on booking.',
    preparation: ['Kayangan Lake has 150 steps; good footwear helps', 'Wreck diving can be added for certified divers'],
    cancellation: POLICY_DOM, faqs: FAQ_DOM,
    departures: [{ date: '2026-11-27', note: 'Start of dry season' }, { date: '2027-02-05', note: 'Peak season' }, { date: '2027-04-16', note: 'Summer' }],
    visaNote: 'No visa required.'
  },
  {
    id: 'ph-siargao-surf', validUntil: '2027-10-31', airport: 'IAO', title: 'Siargao Surf & Island Hopping', destinationId: 'siargao', destination: 'Siargao', country: 'Philippines', type: 'domestic', region: 'Mindanao',
    category: 'Adventure', duration: { days: 4, nights: 3 }, priceFrom: 21900, childRate: 0.8, groupSize: 'Private, 2 to 10 travelers',
    images: ['1505118380757-91f5f5632de0', '1502680390469-be75c86b636f', '1505228395891-9a51e7e86bf6', '1512100356356-de1b84283e18'],
    summary: 'Beginner surf lessons at Cloud 9, the Magpupungko rock pools at low tide and a three-island boat day, with a General Luna base.',
    highlights: ['2 surf lessons with a local instructor', 'Naked, Daku and Guyam islands', 'Magpupungko rock pools', 'Sugba Lagoon paddleboarding', 'Scooter rental included'],
    inclusions: ['Round-trip flights Manila–Siargao', 'Airport transfers', '3 nights boutique resort in General Luna, daily breakfast', 'Tri-island hopping with lunch', '2 beginner surf lessons with board', 'Magpupungko and Sugba Lagoon land tour', 'Environmental fees'],
    exclusions: ['Meals not listed', 'Scooter fuel', 'Personal expenses'],
    itinerary: [
      { day: 1, title: 'Arrive Siargao', desc: 'Check in at General Luna and a sunset at the Cloud 9 boardwalk.', items: ['Flight MNL–IAO', 'Cloud 9 boardwalk'] },
      { day: 2, title: 'Island hopping', desc: 'Naked Island, Daku Island lunch and Guyam Island.', items: ['Boat 8 AM–3 PM', 'Afternoon surf lesson 1'] },
      { day: 3, title: 'Land tour and surf', desc: 'Magpupungko rock pools at low tide, Sugba Lagoon by boat, surf lesson 2 at sunset.', items: ['Land tour 7 AM', 'Surf lesson 2'] },
      { day: 4, title: 'Depart', desc: 'Free morning and airport transfer.', items: ['Flight IAO–MNL'] }
    ],
    accommodation: 'Sample resort: Siargao Bleu or similar. Final resort confirmed on booking.',
    preparation: ['Rock-pool timing depends on the tide; your itinerary is adjusted to it', 'Surf lessons are suitable for complete beginners', 'Bring rash guards and reef-safe sunscreen'],
    cancellation: POLICY_DOM, faqs: FAQ_DOM,
    departures: [{ date: '2027-03-19', note: 'Calm season' }, { date: '2027-05-21', note: 'Summer' }, { date: '2027-09-24', note: 'Surf season' }],
    visaNote: 'No visa required.'
  },
  {
    id: 'ph-cebu-south', validUntil: '2027-06-30', airport: 'CEB', title: 'Cebu South: Kawasan, Moalboal & Oslob', destinationId: 'cebu', destination: 'Cebu', country: 'Philippines', type: 'domestic', region: 'Visayas',
    category: 'Adventure', duration: { days: 4, nights: 3 }, priceFrom: 19900, childRate: 0.8, groupSize: 'Private, 2 to 14 travelers',
    images: ['1433086966358-54859d0ed716', '1551244072-5d12893278ab', '1530053969600-caed2596d242', '1519451241324-20b4ea2c4220'],
    summary: 'Canyoneering to Kawasan Falls, the Moalboal sardine run and Pescador Island, plus a Cebu City heritage afternoon with lechon.',
    highlights: ['Kawasan canyoneering', 'Moalboal sardine run snorkel', 'Pescador Island', 'Sumilon sandbar', 'Cebu heritage walk and lechon'],
    inclusions: ['Round-trip flights Manila–Cebu', 'Private van throughout', '2 nights Moalboal resort + 1 night Cebu City hotel, daily breakfast', 'Canyoneering with guide, gear and lunch', 'Sardine run and Pescador boat trip', 'Sumilon Island day with lunch', 'Environmental fees'],
    exclusions: ['Meals not listed', 'Whale-shark activity (not offered; see note)', 'Personal expenses'],
    itinerary: [
      { day: 1, title: 'Arrive Cebu, drive south', desc: 'Private van to Moalboal with a Simala Shrine stop.', items: ['Flight MNL–CEB', 'Simala Shrine', 'Moalboal check-in'] },
      { day: 2, title: 'Kawasan canyoneering', desc: 'Jump, swim and trek to Kawasan Falls with a licensed guide.', items: ['Canyoneering 7 AM–1 PM', 'Free afternoon'] },
      { day: 3, title: 'Sardines and Sumilon', desc: 'Sardine run and Pescador Island at dawn, then the Sumilon sandbar.', items: ['Snorkel 6 AM', 'Sumilon Island'] },
      { day: 4, title: 'Cebu City and depart', desc: 'Heritage walk, lechon lunch and your evening flight.', items: ['Magellan’s Cross', 'Lechon lunch', 'Flight CEB–MNL'] }
    ],
    accommodation: 'Sample: Club Serena Moalboal or similar; Bai Hotel Cebu or similar. Final hotels confirmed on booking.',
    preparation: ['Canyoneering requires basic swimming ability; life vests and helmets are provided', 'Dreamspree does not sell whale-shark interactions; we can suggest responsible alternatives', 'Bring water shoes'],
    cancellation: POLICY_DOM, faqs: FAQ_DOM,
    departures: [{ date: '2027-01-29', note: 'Sinulog weekend' }, { date: '2027-03-26', note: 'Dry season' }, { date: '2027-05-28', note: 'Summer' }],
    visaNote: 'No visa required.'
  },
  {
    id: 'ph-bohol-countryside', validUntil: '2027-05-31', airport: 'TAG', title: 'Bohol Countryside & Panglao Beach', destinationId: 'bohol', destination: 'Bohol', country: 'Philippines', type: 'domestic', region: 'Visayas',
    category: 'Family', duration: { days: 3, nights: 2 }, priceFrom: 15900, childRate: 0.8, groupSize: 'Private, 2 to 16 travelers',
    images: ['1540202404-a2f29016b523', '1555400038-63f5ba517a47', '1432405972618-c60b0225b8f9', '1544550581-5f7ceaf7f992'],
    summary: 'The full countryside tour with the Chocolate Hills, tarsiers and a Loboc River lunch cruise, then a beach day on Panglao with Balicasag snorkelling.',
    highlights: ['Chocolate Hills viewpoint', 'Tarsier sanctuary', 'Loboc River floating lunch', 'Balicasag Island turtles', 'Alona Beach resort'],
    inclusions: ['Round-trip flights Manila–Panglao', 'Private van transfers and countryside tour', '2 nights Panglao resort, daily breakfast', 'Loboc River lunch cruise', 'Balicasag and Virgin Island boat trip', 'Entrance and environmental fees'],
    exclusions: ['Meals not listed', 'Personal expenses'],
    itinerary: [
      { day: 1, title: 'Countryside tour', desc: 'Straight from the airport: Chocolate Hills, tarsiers, Loboc River lunch, Baclayon Church.', items: ['Flight MNL–TAG', 'Countryside tour 10 AM–5 PM'] },
      { day: 2, title: 'Balicasag and Virgin Island', desc: 'Dolphin watching at dawn, Balicasag turtle snorkel, Virgin Island sandbar.', items: ['Boat 6 AM–1 PM', 'Free afternoon on Alona'] },
      { day: 3, title: 'Depart', desc: 'Beach morning and airport transfer.', items: ['Flight TAG–MNL'] }
    ],
    accommodation: 'Sample resort: Henann Resort Alona Beach or similar. Final resort confirmed on booking.',
    preparation: ['Tarsiers are sensitive: no flash and quiet voices', 'Turtle snorkelling is guided; keep a 2-metre distance'],
    cancellation: POLICY_DOM, faqs: FAQ_DOM,
    departures: [{ date: '2026-12-04', note: 'Dry season' }, { date: '2027-02-12', note: 'Peak season' }, { date: '2027-04-09', note: 'Summer' }],
    visaNote: 'No visa required.'
  }
];

/** Order used by the "Recommended" sort and the homepage featured grid. */
export const featuredIds = ['jp-golden-route', 'ph-elnido-lagoons', 'kr-seoul-nami', 'hk-disney-family', 'vn-hanoi-halong', 'ph-siargao-surf'] as const;
