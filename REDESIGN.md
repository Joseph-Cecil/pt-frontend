# AGO Deliver redesign principles

The rules used to redesign the homepage, header, footer and tab bar on the
`feature/colorful-redesign` branch. Apply them to every other page so the app
reads as one product.

Reference implementation: `src/pages/Homepage.tsx`. When in doubt, copy what it does.

---

## 1. The idea

AGO Deliver brings **anything from anyone in Accra**, including the chop bar,
the market stall and the kiosk, not only big shops. The design should feel like
a busy, sunny Accra market: **bold, warm, photo-led and friendly**, never
muted, never corporate.

- Show **real people, real stalls and real products**. Photos do most of the selling.
- Be **loud with colour but disciplined**: a few colours, used with clear jobs.
- Stay **fast on patchy mobile data**. Every image is small, every page works on a phone first.
- Talk like a neighbour: light Pidgin for customers, plain English for vendors and admin.

---

## 2. Colour

Four base colours, plus red for one job only. All tokens live in
`tailwind.config.js` under `ago`.

| Token | Hex | Role |
|---|---|---|
| `ago-green` | `#0E7C4A` | Main brand surface: hero panels, active states, links, positive status |
| `ago-green-deep` | `#0A5C37` | Hover/pressed green, green text on light backgrounds |
| `ago-green-soft` | `#2E9466` | Image placeholders on green; "Deliver" in the logo on black |
| `ago-green-tint` | `#E3F4EA` | Selected rows, active tab pill, light green chips |
| `ago-sun` | `#FFC93C` | Highlights: kicker pills, promo cards, accent words in headings |
| `ago-sun-soft` / `-tint` | `#FFDE85` / `#FDE7B0` | Placeholders and light yellow surfaces |
| `ago-sun-deep` | `#6B4A00` | Small text on yellow (kickers) |
| `ago-ink` | `#1A1714` | Body text, black cards/banners, footer |
| `ago-ink-soft` | `#332E29` | Placeholders on black |
| white | `#FFFFFF` | Page background, cards, inputs |
| `ago-sand` | `#F4F2EE` | Quiet fills: pill buttons, input-ish chips, empty states |
| `ago-line` | `#ECE8E1` | Hairline borders and dividers |
| `ago-muted` | `#5E5850` | Secondary text (passes 4.5:1 on white) |
| `ago-red` | `#D7372B` | **Primary action buttons only** |
| `ago-red-deep` | `#B3261E` | Hover on red buttons |

### Rules

- **Page background is white.** Colour comes from panels, cards and buttons placed on it.
- **Red = the main thing to tap.** Use it for the primary action on a screen
  (Find, Sign In, Sign up, Start selling, Place order, Pay). Usually one per
  section, white text, never as a background, badge, icon or decoration.
- **Neighbours never share a colour.** In grids of coloured items, cycle
  green → yellow → black so no two adjacent cards match.
- On **black**, accent text is yellow (`text-ago-sun`) or `ago-green-soft`; plain green is too dark.
- On **yellow**, text is `ago-ink`; small labels use `ago-sun-deep`.
- On **green**, text is white; highlighted words are `ago-sun`.
- **Do not use** the old Classical colours (`paper`, `surface`, `gold`,
  `gold-deep`, `divider`, `font-heading`) or ad-hoc Tailwind palettes
  (`blue-50`, `purple-600`, `gray-*`, gradients) on redesigned surfaces.
- Status colours (success/warning/error in forms and order states) stay semantic, but prefer
  `ago-green` for success and keep error red for form errors only.

---

## 3. Typography

| Use | Class | Font |
|---|---|---|
| Headings, card titles, logo, big numbers | `font-display font-extrabold` | Bricolage Grotesque 600/800 |
| Everything else | `font-friendly` | DM Sans 400/500/700 |

Fonts are self-hosted through `@fontsource` (imported in `src/main.tsx`).

- Set `font-friendly text-ago-ink` on a redesigned page's root element.
  The global `font-sans` is still the old serif until every page is converted.
- Headings: tight tracking `tracking-[-0.02em]` (`-0.03em` for the largest).
- Type scale used so far (phone → desktop):
  - Hero h1: `text-[40px] sm:text-6xl lg:text-[72px]`, `leading-[0.98]`
  - Section h2: `text-[22px] lg:text-[34px]`
  - Card/banner h3: `text-[22px]`–`text-2xl` → `lg:text-[32px]`
  - Card title: `text-lg lg:text-[21px]`
  - Body: `text-[15px]`–`text-base`; secondary `text-sm` / `text-[13px]` in `text-ago-muted`
  - Kickers/labels: `text-xs font-bold uppercase tracking-[0.08em]`
- Labels are **normal case** except kickers. No tiny uppercase nav labels.
- Inputs are at least 16px so iOS does not zoom.

---

## 4. Shape, spacing and layout

- **Rounded and soft.** Radii in use:
  - Big panels/hero: `rounded-[28px] lg:rounded-[32px]`
  - Cards/banners: `rounded-[22px] lg:rounded-3xl`
  - Images inside cards: `rounded-[18px]`–`rounded-2xl`
  - Buttons: `rounded-xl`/`rounded-[14px]` (blocky CTAs) or `rounded-full` (pills, nav)
- No 4px corners, no hairline-only "editorial" cards, no drop shadows except menus and popovers (`shadow-lg`).
- Page container: `mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8`, `pb-12`.
- Section rhythm: `mt-8` on phone, `lg:mt-14` on desktop. Heading → content gap `mt-3.5 lg:mt-5`.
- Card padding: `p-3.5 sm:p-4` small cards, `p-5 sm:p-8 lg:p-12` hero panels.
- **Phone first.** Grids go `grid-cols-2` → `sm:grid-cols-3` → `lg:grid-cols-6` (or similar).
  Long lists of cards scroll sideways on phone: `-mx-4 flex gap-3 overflow-x-auto px-4 snap-x`, with the scrollbar hidden.
- Touch targets are at least **44px** (`h-11`) everywhere.

---

## 5. Components and recipes

Copy these class recipes; they are what the homepage uses.

### Buttons

| Kind | Recipe |
|---|---|
| Primary (red) | `h-11 sm:h-12 rounded-xl bg-ago-red px-5 font-bold text-white hover:bg-ago-red-deep active:scale-[0.96]` |
| Secondary (black) | `h-11 rounded-xl bg-ago-ink px-5 font-bold text-white hover:bg-ago-green-deep` |
| Outline | `h-11 rounded-xl border border-ago-ink bg-white font-bold text-ago-ink hover:bg-ago-sun` |
| Pill / quiet | `h-11 rounded-full bg-ago-sand px-4 hover:bg-ago-green-tint` |
| Icon-only | `size-11 rounded-full bg-ago-sand` + `aria-label` |
| Text link | `font-bold text-ago-green hover:text-ago-green-deep` + arrow icon |

Links styled as buttons need `no-underline` and a `hover:text-…` that matches their resting colour (global link styles otherwise recolour them).

### Hero panel
Green rounded panel. Yellow kicker pill (`rounded-full bg-ago-sun px-3 py-1 text-xs font-bold`),
big two-line heading with the second line in `text-ago-sun`, one short line of copy,
the main action, and photos on the right (desktop) or below (phone).

### Search bar
White, `h-14 sm:h-16 rounded-[18px]`, search icon on the left, red **Find** button inside on the right,
`focus-within:ring-4 ring-ago-sun`.

### Photo cards (services, categories with a photo)
- The photo fills the card: wrapper `absolute inset-0 -z-10`, image `object-cover`, `group-hover:scale-[1.04]`.
- A scrim keeps text readable: `absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/45 to-black/0`.
- White title and description sit at the bottom (`flex-col justify-end`).
- A round icon badge top-left carries the brand colour (`size-9 rounded-full`, green / yellow / black cycling; black badges get yellow icons).
- Card: `relative isolate overflow-hidden rounded-[22px] min-h-[188px] lg:min-h-[230px]`, lift on hover (`hover:-translate-y-0.5`), press (`active:scale-[0.97]`).

### Vendor / shop cards
Photo on top (`h-[156px] rounded-[18px]`), white **Open now** pill over the photo when open,
name `text-[17px] font-bold`, what they sell in `text-ago-muted`, time and fee with a clock icon.

### Promo and info banners
- **Yellow** banner: offers, loyalty, gifts. Kicker in `ago-sun-deep`, ink heading, red or black button, photo on the right.
- **Black** banner: vendor/rider recruitment. Yellow pill kicker, white heading with a yellow phrase, red button, photo on the right.
- **Green** panel: heroes and key moments.

### Service request pages
Gas, MoMo, wellness, bins and similar forms use `src/components/service/ServiceUi.tsx`:
`ServiceShell` (white page + green hero with photo), `Step` (numbered card), `Chip`,
`OptionCard`, `CostSummary` (yellow breakdown with big total) and `ResultDialog`
(pop-in success popup with ticket-style code). Field and button class recipes live in
`src/lib/formStyles.ts` (`fieldClass`, `labelClass`, `cardClass`, `redButtonClass`,
`outlineButtonClass`). Sign-in screens use `src/components/auth/AuthUi.tsx` instead.

### Status pills
Use `<StatusPill status={…} />` (`src/components/StatusPill.tsx`) for any order/job status:
yellow while in progress, light green when done, black when cancelled/failed. Labels come from
`statusLabel()` in `src/lib/statusLabel.ts`.

### Progress
Chunky segments (`h-2.5 w-7 rounded-full`), done = `bg-ago-ink`, to-do = soft tint of the surface.

### Navigation chrome (already done)
- Header: white, `font-friendly`, AgoDeliver logo, pill nav links (active = `bg-ago-green-tint text-ago-green-deep`), red Sign In.
- Tab bar: white, active icon sits in a light-green pill, labels `text-xs` normal case.
- Footer: black, logo with green "Deliver", yellow column headings, yellow call button.
- Menus (sheet/dropdown): rounded-2xl items, green profile card, yellow icon squares, green when active.

### Logo
`<Logo />` renders **AgoDeliver**: "Ago" in ink and "Deliver" in `ago-green`. Use `tone="dark"` on black
(white "Ago", `ago-green-soft` "Deliver").

---

## 6. Images

Photos are the core of this design. Every visual slot should show a real photo when one exists.

- **Never ship originals.** Source photos (e.g. in `pt-frontend/images/`, which is not for deploy) are
  compressed to **WebP** in `public/…` with Pillow: `ImageOps.exif_transpose`, `ImageOps.fit` to the
  slot's ratio at about 2× display size, `quality≈74–78`. Targets: card photos ~440×500 (<75 KB),
  thumbnails ~288px (<35 KB), hero tiles ~720×560 (<90 KB).
- Static homepage photos live in `public/home/` (`services/*.webp`, `hero-*.webp`, `rider.webp`, `vendor.webp`).
  Follow the same pattern per page (`public/<page>/…`).
- Use **`<FallbackImage>`** (`src/components/FallbackImage.tsx`) for every image: it tries a list of
  sources in order (static photo → vendor photo from the API) and falls back to colourful icon art
  (`IconArt`) when nothing loads, so a slot is never broken or empty.
- Always `object-cover`, always inside a rounded, `overflow-hidden` box with a fixed height or aspect ratio (no layout shift).
- Prefer data photos (vendor `imageUrl`, menu item images) over stock wherever the data has them.
- Decorative images use `alt=""`; images that carry meaning get a short alt.

---

## 7. Motion

- Press feedback on everything tappable: `active:scale-[0.96]`–`[0.98]`.
- Hover: small lift on cards (`hover:-translate-y-0.5`) or a slight photo zoom (`scale-[1.03–1.04]`, 300ms).
- Keep transitions short (150–300ms). No stagger animations, no auto-moving content beyond the sponsored carousel.
- Respect reduced motion: use `motion-safe:` for anything looping, and `useReducedMotion()` for Framer Motion.

---

## 8. Accessibility

- Text contrast at least 4.5:1 (3:1 for 24px+ bold). The token pairings in section 2 are chosen to pass; don't invent new ones.
- Real elements: `<button>` for actions, `<Link>`/`<a>` for navigation, `<label>`/`aria-label` on inputs.
- Icon-only controls need `aria-label`; decorative icons and scrims get `aria-hidden`.
- Never rely on colour alone. Active states also change weight or add a pill/background.
- Focus must stay visible (the yellow focus ring on inputs, default rings on buttons).

---

## 9. Voice and copy

- Customer-facing copy: short, warm, a little Pidgin. "Ugo Deliver, Yeah, AgoDeliver.",
  "Type am, we go buy am.", "No shop? No wahala."
- Vendor, rider and admin copy: plain English.
- Headings ask or promise ("What you need today?", "Near you in Osu"); buttons say the action ("Find", "Start selling", "Claim it").
- Never invent numbers. Counts, fees and times come from the API (`useBaseDeliveryFeeGhs`, `estimateDeliveryTime`, pagination totals).
- Currency: `₵` with whole cedis in tight spaces, two decimals on totals.

---

## 10. Legacy names and staff dashboards

The old Classical names still exist but now point at the new palette, so any screen not yet
rewritten (mainly the staff dashboards and their tabs) already looks on-brand:

| Old name | Now means |
|---|---|
| `paper` | white |
| `surface` | `ago-sand` |
| `ink` | `ago-ink` |
| `gold` / `gold-deep` / `gold-light` / `gold-100` | `ago-green` / `-deep` / `-soft` / `-tint` |
| `divider` | a warm hairline (`#E5E1DA`) |
| `font-sans` / `font-heading` | DM Sans / Bricolage Grotesque |
| shadcn `--primary`, `--ring`, `--accent`… | green, green, green tint… (`src/global.css`) |

Stock Tailwind colours (`blue-500`, `gray-600`, `amber-100`…) were swept onto the palette: blues,
purples and greens → green; ambers and oranges → yellow; reds → red; greys → sand/line/muted/ink.
Don't add new stock palette colours; use `ago-*`.

Staff dashboards use `StaffShell` (black banner, yellow role pill, stat tiles with yellow numbers)
and `StaffTabs` (green pill tabs). Keep them dense: smaller type, more rows per screen, no hero photos.

## 11. Converting a page: checklist

1. Root: `bg-white font-friendly text-ago-ink`, container from section 4.
2. Replace Classical classes: `font-heading` → `font-display font-extrabold`, `gold*` → green/yellow roles,
   `paper/surface` → white/`ago-sand`, `divider` → `ago-line`, `rounded-[4px]` → the radii above, `.plate`/`PlateImage` → `FallbackImage` in a rounded box.
3. Pick the page's **one primary action** and make it the red button. Everything else is black, outline or pill.
4. Add photos: vendor/menu images from the API first, then static WebP photos, with `FallbackImage` fallbacks.
5. Use colour blocks with jobs: green for the key panel, yellow for offers and highlights, black for recruitment or emphasis.
6. Check phone width first (390px), then desktop (1280px+). No horizontal page scroll; side-scrolling rows only on purpose.
7. Check 44px targets, labels, contrast and reduced motion.
8. Keep behaviour: restyle only. Don't change API calls, routes or business logic in a design pass.
9. Run `npx tsc --noEmit`, `npx eslint <files>`, and `npm run build`.

---

## 12. Where things live

| What | Where |
|---|---|
| Colour and font tokens | `tailwind.config.js` (`ago`, `font-display`, `font-friendly`) |
| Font imports | `src/main.tsx` |
| Reference page | `src/pages/Homepage.tsx` |
| Image with fallback | `src/components/FallbackImage.tsx` |
| Status pill | `src/components/StatusPill.tsx`, `src/lib/statusLabel.ts` |
| Service page parts | `src/components/service/ServiceUi.tsx`, `src/lib/formStyles.ts` |
| Sign-in parts | `src/components/auth/AuthShell.tsx`, `src/components/auth/AuthUi.tsx` |
| Logo | `src/components/Logo.tsx` |
| Chrome | `src/components/Header.tsx`, `MainNav.tsx`, `MobileNav.tsx`, `Username.tsx`, `Footer.tsx`, `TabBar.tsx` |
| Static photos | `public/home/` |
| Old design system (being replaced) | `DESIGN.md` |
