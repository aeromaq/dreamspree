# Dreamspree Travel & Tours — Website Frontend

The Dreamspree website as a **Next.js (App Router) + React + TypeScript** application, hosted on Vercel. It is a page-for-page conversion of the earlier static HTML prototype: same design, responsive layouts, interactions, animations and user journeys, rebuilt as reusable components.

This is the **frontend foundation** for Phase 1. All content still comes from local **mock data** in `src/data/`. Nothing is connected to a backend yet; the Django Wagtail CMS API is the next step (see [Towards the CMS](#towards-the-cms)).

Positioning: *“Dreamspree stands behind your whole trip.”* Premium assurance at fair prices, led by curated packages, transparent trip information, visa assistance throughout the journey and human travel consultants.

## Run it locally

Requires Node.js 22 (pinned in `package.json` `engines`, which Vercel also uses).

```bash
npm ci
npm run dev        # http://localhost:3000
npm run check      # typecheck + lint + production build
npm run build && npm start   # production build locally
```

## Stack

| | |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack), React 19 |
| Language | TypeScript (strict) |
| Styling | The prototype's design system as global CSS (`src/styles/`), BEM class names, `--color-*` / `--s-*` / `--fs-*` tokens |
| Font | Manrope via `next/font` (self-hosted at build, no runtime Google request) |
| Motion | GSAP 3 + ScrollTrigger (npm), wrapped in `src/lib/motion.ts` |
| Lint | ESLint 9 flat config with `eslint-config-next` (core web vitals + TypeScript, React Compiler rules) |
| Hosting | Vercel (`vercel.json`); production deploys from `master` |

Dependency versions are pinned exactly in `package.json`.

## Routes

| Route | Rendering | Purpose |
| --- | --- | --- |
| `/` | Static | Homepage: campaign hero carousel, tabbed search panel, destinations, featured packages, why Dreamspree, visa section, custom trip, services, how it works, travel stories, consultant CTA |
| `/explore` | Dynamic (reads search params) | Package catalogue: destination rail, filters (search, type, region, budget, duration, category), sort, active filter chips, destination intro, "fits your dates" matching, empty state, more destinations on request |
| `/packages/[id]` | Static (SSG, one page per package) | Package detail: gallery and lightbox, tabs (overview, itinerary accordion, inclusions, preparation, policy and FAQs), booking panel with departures, "Another date" custom option, travelers, sample total, Add to Travel Cart, mobile booking bar, related packages |
| `/visa` | Static | Visa Readiness Checker: destination → trip details → illustrative checklist with progress, saved on the device |
| `/cart` | Static shell, client cart | Travel Cart: line items, quantities, edit/remove, visa suggestions, "complete your trip", order summary, then a three-step quotation checkout (cart → your details → request sent) |
| `/about` | Static | Story, mission and vision, how we work, proposed partner verification standard, Promise concept, contact |

Old prototype URLs (`/index.html`, `/explore.html`, `/package.html?id=…`, `/visa.html`, `/cart.html`, `/about.html`, `/trip-builder.html`) permanently redirect to the new routes (`next.config.ts`). Unknown routes and package IDs get a 404 page.

## Project structure

```
src/
├── app/                      routes (App Router): layout, pages, metadata, not-found
│   ├── layout.tsx            <html>, font, global CSS, providers, header, footer, mini cart, modal host
│   ├── page.tsx              homepage
│   ├── explore/page.tsx
│   ├── packages/[id]/        page.tsx (generateStaticParams + metadata), not-found.tsx
│   ├── visa/page.tsx · cart/page.tsx · about/page.tsx · not-found.tsx
├── components/
│   ├── layout/               SiteHeader (nav, mobile drawer), SiteFooter, PageHead, Drawer, PageMotion
│   ├── providers/            Today, Toast, Cart, Modal and Actions providers (see Architecture)
│   ├── ui/                   Icon, Picture, Accordion, Skeletons, VisaBadge, ConsultButton, CustomTripButton
│   ├── forms/                Field, SelectField, PaxPicker, WhenPicker, PlaceField (combobox), InclPicker, DepartureList
│   ├── cards/                PackageCard, DestinationCard, StoryCard, ServiceCard, CartToggleButton
│   ├── home/                 HeroCarousel, SearchWidget, CustomTripBand, StoryReader
│   ├── explore/              ExploreCatalogue
│   ├── packages/             PackageView, PackageTabs, Lightbox
│   ├── visa/                 VisaChecker
│   ├── cart/                 TravelCart (page), CartDrawer (mini cart), CartForm, MultiForm, QuickAdd …
│   └── enquiry/              EnquiryForm
├── data/                     mock content (typed): packages, destinations, stories, visa, campaigns, services, cart catalogue, places, company
├── lib/                      pure helpers: catalog queries, dates, formatting, images, validation, travelers, when-picker state, motion
│   └── cart/                 cart store (localStorage + useSyncExternalStore), item descriptions and totals
├── hooks/                    useTabs, useFieldErrors, useDismiss, useShare
├── types/index.ts            content types (Package, Destination, Story, Campaign, Visa…) — the contract for the CMS
└── styles/                   styles.css (tokens, base, layout), components.css, responsive.css
public/                       favicon, app icons, logo, web manifest
```

## Architecture

- **Server components by default.** Pages and static sections render on the server (and are prerendered at build). Only interactive pieces are client components (`'use client'`).
- **Providers** (`src/app/layout.tsx`), outermost first:
  - `TodayProvider` passes the build/request date down so departure lists render the same on server and client.
  - `ToastProvider` shows status messages (`aria-live`).
  - `CartProvider` exposes the Travel Cart (`useCart()`): items, totals, `hydrated`, the store and the mini cart's open state. The store lives in `localStorage` (`dreamspree.cart.v1`) and is read with `useSyncExternalStore`, so every component and other browser tabs stay in sync.
  - `ModalProvider` is the one shared dialog: focus moves in, Tab is trapped, Escape closes, focus returns, and a half-filled form is protected from an accidental backdrop click.
  - `ActionsProvider` (`useActions()`) holds the site-wide actions: open an enquiry or a consultation, open a story, open a Travel Cart form (single or multi-line), start a custom trip, open/close the mini cart, toggle a package in the cart, route a service. This replaces the prototype's delegated `data-*` click handlers.
- **Forms** are controlled React components. Shared pickers expose a small imperative handle (`validate()`, `open()`, `focus()`) so a parent form can validate them in order and focus the first problem.
- **Motion** goes through `src/lib/motion.ts` (GSAP with `prefers-reduced-motion` and no-GSAP fallbacks). `PageMotion` runs the scroll reveals (`data-reveal`, `data-stagger`) on every route change.
- **Images** are plain `<img>` elements from the Unsplash CDN (sized via URL), with a loading state and a branded fallback box (`Picture`). The existing CSS crops depend on that markup; moving to `next/image` with CMS renditions is a Phase 1 option.
- **Security headers** (`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`) are set in `next.config.ts`. No third-party scripts, tags or trackers are loaded.

## User journeys

1. **Find a package.** Home search (Tours tab: trip type → destination → dates → travelers) → `/explore?dest=…&when=…` with matching departures first → `/packages/[id]` with the dates and travelers carried over → choose a departure (or "Another date" for a custom trip) → **Add to Travel Cart** → mini cart opens.
2. **Browse and save.** `/explore` filters and sort → the bag button on any card adds or removes that package (toast with "View cart").
3. **Request a single service.** Home search tabs for Visa, Flights (round trip, one way, multi-city), Hotels, Transport, Cruises and Insurance → validated → added to the Travel Cart. "Add another country/city/transfer" opens a multi-line form. Corporate opens a proposal enquiry.
4. **Build a custom trip.** Custom Trip tab, the homepage section, Explore or the cart → tick at least two things to include, where and when → custom trip item in the cart (with one tick it offers that single service instead).
5. **Check visa readiness.** `/visa` (or the home Visa tab / a destination's visa link with `?dest=`) → destination → trip details → checklist to tick off (saved on the device) → add visa assistance to the cart, request a consultation, print, or start over.
6. **Send one quotation request.** Mini cart or `/cart` → adjust travelers, edit or remove items, add suggested visa help or more services → **Request quotation** (`/cart#checkout`) → contact details → confirmation with a demo reference (`DSQ-DEMO-xxxxx`). The cart empties like an order; nothing is sent.
7. **Talk to a consultant.** "Talk to a Consultant" in the header, CTAs and stories → enquiry form in the modal → confirmation.
8. **Read a story.** Travel stories open in the modal with related packages.

## Design system (v3)

- **Typography:** Manrope, a variable sans-serif (400–800), is used for everything: body copy, navigation, buttons, forms, cards and labels in regular to bold weights, and headings in ExtraBold (800) with tight tracking. There are no serif or decorative faces. Sizes scale with `clamp()`.
- **Colour:** taken from the logo. Logo green `#8CC63E` is the primary brand colour, used for indicators, highlights and accents on dark backgrounds. Buttons and CTAs use a deeper green from the same family, `#47801E` (hover `#3E701A`), with white labels at 4.8:1 or better; the bright logo green cannot carry white text (2.05:1). A darker `#4A6A1F` carries green text, links and icons on light backgrounds. Deep green `#14301C` covers dark sections, the footer and selected states. Logo sky blue `#00ADEF` / `#006F99` is reserved for information and visa signals. Sun yellow `#F5EE2C` is used sparingly: the cart count and campaign prices on dark. Surfaces are white and a soft green-tinted `#F4F7F1`, and text is `#16241A`. All tokens are `--color-*` variables at the top of `src/styles/styles.css`.
- **Icons:** one inline SVG set with a size scale (`--icon-xs` 14px in badges, `--icon-sm` 16px inline, `--icon-md` 20px in buttons and fields, `--icon-lg` 24px in feature tiles, `--icon-xl` 28px in step markers). SVGs never shrink inside flex rows.
- **Logo and favicon:** the logo is shown as supplied, with square corners and no padding, border, shadow or background. The favicon is a simplified version of the logo emblem (green frame, sun, palm and sea) drawn in the logo's exact colours, with bolder shapes so it stays legible at 16px. It ships as SVG, ICO (16/32/48) and PNG touch and app icons.
- **Navigation:** the header's Travel Cart button (shopping-bag icon with an item count) opens the mini cart. Package cards carry the same bag icon as their add-to-cart button.
- **Search panel:** each tab asks only what that service needs. All fields share one height, labels sit on one line, and travelers are chosen in a small adults/children picker instead of a long dropdown.
  - *Tours & Packages:* trip type (International or Domestic) first, then a destination, then travel dates. The date picker follows the destination: it lists that destination's scheduled departures as date ranges and only the months that have departures. "Build a custom trip" sits under the form.
  - *Custom Trip:* its own tab, second after packages (also linked from the mobile menu as "Build a Custom Trip", `/#custom`). Travelers tick what to include, then where, when and how many; "Plan my trip" opens the full form for pace, hotel class, budget and notes.
  - *Visa:* visa country, travel dates (exact dates or a month; "Return date not decided yet" hides the return; leaving it empty reads "Not decided yet") and applicants.
  - *Flights:* Round trip, One way or Multi-city, then From and To. Multi-city turns the tab into one row per flight (From, To, Date, up to 6, each starting where the last one landed), keeping what was already entered; the whole trip goes into the cart as one itinerary. The cart's edit form has the same three choices. Both search any of 150+ airports worldwide by 3-letter code, city or country; anything not on the list is kept as typed for the consultant. No trip type, because it is an airfare-only quotation.
  - *Hotels:* city or area (worldwide search), check-in and check-out, guests and rooms. "Add another city" opens a multi-city form with one row per city; each row becomes its own hotel item and starts on the previous check-out.
  - *Transport:* no trip type. Choose a service (airport transfer, intercity transfer, day tour, car with driver, self-drive rental, private van, coach or bus), a pick-up city or airport worldwide, and dates: one date for transfers and day tours, a start and end for hires and rentals.
  - *Insurance and Corporate:* worldwide destination search, departure and return dates. Corporate sends a proposal request.
- **Several lines at once:** Visa ("Add another country"), Hotels ("Add another city") and Transport ("Add another transfer or car") open one shared form with a row per line and shared traveler counts. Visa, hotel and transport rows each become their own cart item. (Multi-city flights are a choice on the Flights tab instead.) Tours, cruises, insurance and corporate travel do not have it: a package or cruise is already a whole trip, one policy covers every country, and corporate trips are planned in a proposal.
- **Travelers and groups:** counters go up to 12 people. "More than 12? Book as a group" switches to one number from 13 to 100; groups get group rates quoted by a consultant (packages hide the sample total) and show as "Group of 25 travelers" everywhere. In modals the counters are shown inline, so nothing pops over other fields.
  - *Cruises:* region, then a month, exact dates or a flexible length.
- **Date picker:** one control with up to three modes, switched on per form: *Exact dates* (departure and return), *Month*, and *Flexible* (number of nights, optionally around a month). On the homepage it opens as a popover; inside forms it is shown inline. Searches carry the dates to Explore, where packages that depart on those dates come first and are marked "fits your dates", and on to the package page.
- **Package departures:** every departure is shown as a range (departure + the package's nights), with weekdays and its seasonal note. "Another date" opens departure and return fields; the return defaults to the package length, departures past `validUntil` are refused, and the booking becomes a *custom trip* priced on request.
- **Custom trips:** travelers say where (optional), when, and tick what to include (flights, flight reservation for a visa, hotel, airport transfers, city tour, activities, theme parks, island hopping, private car, visa, insurance, meals), plus pace, hotel class, budget and notes. It opens from the Tours tab, the homepage section (ticks carry over), Explore and the Travel Cart, and lands in the cart as its own item. A custom trip needs at least 2 things ticked; with only one, the form offers that service directly instead (for example "Request a hotel").
- **Cards:** package cards reserve the image's top-left for the duration and category badges and a fixed 44px top-right slot for the add-to-cart button, so they cannot overlap at any width. Destination cards show their tagline, price and package count at all times (no hover-only text), grow with their copy instead of clipping it, and place a scrim directly behind the copy. White text over photography was measured in the rendered pages at 4.5:1 or better.
- **Grids:** every `fr` column is `minmax(0, …fr)` so long content cannot push a column wider than its share.
- **Headers:** the homepage keeps an immersive hero; subpages use a compact `page-head` band. Explore shows a destination intro (description, best season, visa status, next step) when a destination is selected.
- **Motion:** scroll reveals only move content slightly; they never fade it out or hide it. Text stays readable and focusable even before its animation plays, and it appears in full-page screenshots.

## Editing the mock data

Everything product-like lives in `src/data/` and is typed by `src/types/index.ts`:

- `packages.ts` – 13 sample packages across the ten priority destinations, one schema (`id`, `title`, `destinationId`, `type`, `category`, `duration`, `priceFrom`, `childRate`, `images`, `summary`, `highlights`, `inclusions`, `exclusions`, `itinerary`, `accommodation`, `preparation`, `cancellation`, `faqs`, `departures`, `visaNote`, `validUntil`, `airport`). `validUntil` is the last date a package can depart; departures are shown as ranges of `duration.nights`. Every package has a sample `priceFrom` per adult in PHP; custom dates and groups (13–100) are quoted by a consultant.
- `cart-catalog.ts` – what can be added to the Travel Cart besides packages: visa countries with optional sample fees (`null` = "To be quoted"), flight origins, cabin and hotel classes, transport services, cruise regions, insurance plans and the custom-trip options.
- `places.ts` – the worldwide airport list behind flight search; hotel cities and insurance countries are derived from it.
- `destinations.ts` (visa status, region, best season), `stories.ts`, `visa.ts` (illustrative checklists; items can have a `cond` on the traveler's answers and a `review` flag), `services.ts`, `company.ts`, `images.ts`.
- Photos are Unsplash IDs, so licensed Dreamspree imagery can be swapped in by changing IDs.

## Running a hero campaign

Slide 1 is the brand slide (`src/components/home/HeroCarousel.tsx`). Every entry in `src/data/campaigns.ts` adds a slide, in order: `id`, `label` (tab text), `eyebrow`, `title`, `accent`, `lede`, `image`, `alt`, optional `priceFrom`, `primary` `{ label, href }`, and `secondary` as a link or an enquiry. Slides change every `heroIntervalMs` (7 s); autoplay pauses on hover, focus, a hidden tab or the pause button, and is off under reduced motion. Campaign buttons carry `data-campaign-cta="<id>"` for analytics later.

## Content sources

- The About page story, Mission and Vision come from dreamspreetravel.com/about-us. The Mission and Vision statements are reproduced word for word. The story paragraphs are lightly copy-edited for grammar.
- "More destinations, arranged on request" on Explore and "We also assist with visas for" on the Visa page list the destinations and visa countries named on the live site that have no sample package. On Explore each one starts a custom trip for that place; on the Visa page each opens a pre-filled enquiry.
- The copy does not name or compare against other companies.

## What is simulated

- **Enquiry, booking request and quotation forms** validate client-side and show a success state. Nothing is transmitted or stored.
- **Prices, departures, seats, policies and processing times** are illustrative sample data and are labelled as such throughout.
- **Travel Cart and visa progress** persist only in the browser’s `localStorage` (item types, destinations, traveler counts, dates, ticked checklist items). Packages saved in the old Trip Builder move into the cart automatically. The quotation "checkout" validates and shows a confirmation with a demo reference; nothing is sent, reserved or charged. No passport numbers, identity documents or other sensitive information are requested or stored.
- **Dreamspree Verified** and the **Dreamspree Promise** are presented as a proposed standard and a concept. No accreditation numbers, inspection records or binding guarantees are shown.
- Share uses the Web Share API where available and otherwise copies the link.

## Changes from the static prototype

The conversion keeps the prototype's markup and CSS so pages render the same; pixel comparisons of every page at 1440 px and 390 px match. Deliberate differences:

- **Real routes and URLs:** `/packages/<id>` instead of `package.html?id=…`; old URLs redirect.
- **Consent checkbox is enforced.** The prototype marked it required but never checked it; the enquiry and quotation forms now require it.
- **No fake loading delays.** The prototype showed skeleton cards for a moment before rendering local data. Pages now render immediately; skeletons appear only while the browser-stored cart loads.
- **Fonts and GSAP are bundled** instead of loaded from Google Fonts and cdnjs at runtime.
- On the Travel Cart page, the mini cart's "Request quotation" switches to the details step instead of reloading the page.

## Towards the CMS

Phase 1 replaces `src/data/*` with the Django Wagtail API:

- `src/types/index.ts` is the content contract. Map Wagtail page/snippet fields to these types in a small API layer (e.g. `src/lib/api/`) so components do not change.
- `src/lib/catalog.ts` holds every lookup the pages use (`getPackage`, `departuresFor`, `packagesFor`…); swap its data source for API calls, called from server components with Next.js caching/revalidation.
- `/packages/[id]` already uses `generateStaticParams` + `generateMetadata`; the same pattern works with slugs from the API.
- Story bodies are trusted HTML today (`StoryReader`); with the CMS this becomes Wagtail rich text / StreamField rendering.
- Enquiry and quotation forms currently stop at a confirmation. Submitting them to a real endpoint is a separate, later step with its own privacy review.

## Accessibility and motion

Semantic landmarks and headings, skip link, keyboard-operable tabs (arrow keys), accordions, counters and modals with focus trapping and focus return, visible focus states, labelled inputs with inline error messages, place search built as an ARIA combobox (arrow keys, Enter, Escape), date and traveler pickers that close with Escape without closing the surrounding dialog, `aria-live` regions for results and totals. Animations use transform and opacity, respect `prefers-reduced-motion`, and content stays fully visible if GSAP fails to load.

## Security note

The previous live site was reported to contain injected third-party links. This codebase was written from scratch and reuses only business content (services, contact details, destinations). No HTML, scripts, extensions or tracking code from the existing site were copied. No passport numbers, identity documents or payment details are requested, stored or processed.
