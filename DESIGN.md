# AGO Deliver — design language

> **Being replaced.** The app is moving to the colourful redesign in [`REDESIGN.md`](./REDESIGN.md). Use that for any page you touch; this file only describes pages not yet converted.

Source of truth for the Classical product UI. Prefer this over older cream/orange or indigo comments in CSS.

## Brand
- **Name:** AGO Deliver (never Sprall-Buy)
- **Voice:** Ghanaian, neighborhood, helpful — light Pidgin for customers; plain English for vendor/admin
- **Product shape:** Multi-intent hub (shops, send a rider, MoMo, gas, wellness), not a Yango/Glovo clone
- **Line:** Ugo Deliver, Yeah, *AgoDeliver.*

## Color
| Token | Value | Use |
|-------|--------|-----|
| Paper | `#f3f2f2` | Page canvas |
| Surface | `#eae9e9` | Plate mat, skeleton rows |
| Ink | `#201f1d` | Body text |
| Gold | `#b68235` | Borders, icons, focus ring, outlined buttons |
| Gold deep | `#7d5411` | Body-size gold text, kickers, button labels |
| Divider | `rgba(32, 31, 29, 0.16)` | Hairline rules |
| White | `#ffffff` | Optional inner surfaces |
| Semantic | emerald / amber / red | Status only — not chrome |

Never fill gold CTAs. Never use orange `#ea580c` or cream `#FBF7F2`.

CSS variables in `src/global.css` map `--primary` / `--ring` / `--background` to this system. Named Tailwind colors: `paper`, `surface`, `ink`, `gold`, `gold-deep`, `divider`.

## Typography
- **Headings / buttons:** Cormorant Garamond 600 (`font-heading`), self-hosted
- **Body:** Lora 400 (`font-sans`), self-hosted
- **Kicker:** 12px uppercase, `letter-spacing: 0.16em`, colour `#7d5411` (`.kicker`)
- **Numbers:** `tabular-nums` / `.tabular`
- Titles: `text-balance`. Supporting: `text-pretty`
- Currency: `₵` with two decimals on totals

## Surfaces
- Cards: radius **4px**, hairline divider, no orange glow, no drop shadow by default
- Photos: `.plate` (6px surface mat + hairline outline + sepia filter) via `PlateImage`
- Placeholder plates (until real photos ship): `/public/plates/{shop,food,rider,gas,parcel,generic}.svg`
- Staff chrome: `components/staff/StaffShell.tsx` (ink banner + gold role kicker + tabular stats)
- Chips: outlined gold (`.chip`) or muted divider (`.chip-muted`)
- Toggle: 36×20, gold on / grey off
- Skeleton: hairline rows, no shimmer
- Dashboards stay dense and scannable; do not restyle Super Admin charts as marketing

## Chrome
- Header/footer: paper + hairline colophon
- Customer mobile: bottom tab bar Home / Shops / Orders / You
- Staff dashboards (`/super-admin`, `/delivery-dashboard`, `/handler-dashboard`, `/manage-shop`): no tab bar

## Motion
- Page enter: 300ms `cubic-bezier(0.2, 0, 0, 1)`
- Press: `scale(0.96)`
- Prefer `useReducedMotion()` for Framer Motion
- Global CSS short-circuits animations when `prefers-reduced-motion: reduce`
- No homepage stagger cards

## Accessibility
- Skip link → `#main-content` in `layouts/layout.tsx`
- Auth flows use `<main id="main-content">` in `AuthShell`
- Icon-only controls need `aria-label`; decorative icons `aria-hidden`
- Custom dialogs use `useFocusTrap` (Escape + restore focus)
- Visible `:focus-visible` ring: gold 2px (`#b68235`)

## Routes / behavior to preserve
- All AppRoutes paths, role gates, PWA install, banner on/off
- Ads and marketing sections stay on the homepage when enabled

## Folder ownership (planned — not executed yet)
See `design-plans/wave-7-cross-cutting.md`. Keep editing current `pages/` + `components/` paths until a dedicated move PR.
