# DESIGN.md: RentSafe AI Frontend

Single source of truth for visual direction, color tokens, typography, motion, and accessibility constraints. Synchronized with `src/app/globals.css` (`@theme`) and `src/lib/colors.ts`, and verified by `tests/design-tokens.test.ts`.

## Identity

- **Product:** RentSafe AI (PropTech x LegalTech rental protection platform for boarding houses and apartments in Indonesia).
- **Audience:** Tenants (students and young professionals), Landlords, and platform Admins.
- **Character:** Institutional, calm, factual, and legally grounded. Avoid hype copy, fabricated metrics, decorative glows, and generic SaaS templates.
- **Dial:** `ENERGY 2 / RHYTHM 2 / MOTION 1`
  - **ENERGY 2 (Balanced):** Structured editorial contrast between deep Corporate Navy surfaces and light Slate backgrounds, with Safety Amber reserved for primary actions.
  - **RHYTHM 2 (Consistent with breaks):** Editorial 12-column sections with deliberate layout alternations (asymmetric hero, zig-zag feature bands, 4-stage horizontal workflow band).
  - **MOTION 1 (Calm):** Hover, focus, and state transitions only. No endless loops, tickers, pulsing dots, or decorative scroll choreography. Respect `prefers-reduced-motion: reduce`.

## Color Palette (SSOT)

Core palette is capped at 2 brand colors + 1 structural neutral scale + semantic status tokens. Never use raw Tailwind palette classes (`red-*`, `green-*`, `emerald-*`, `amber-*`, `gray-*`) or undefined color names in app/component code.

| Role                   | Token                                        | Hex                               | Usage                                                      |
| ---------------------- | -------------------------------------------- | --------------------------------- | ---------------------------------------------------------- |
| Primary                | `primary-500`                                | `#0B2147`                         | Corporate Navy: brand identity, headings, primary controls |
| Primary Dark           | `primary-900` / `primary-950`                | `#030811` / `#010408`             | Deep contrast text and auth hero panel backdrop            |
| Primary Tint           | `primary-50` / `primary-100`                 | `#F0F4F9` / `#DCE4F1`             | Soft hover fills, subtle structural borders                |
| Secondary              | `secondary-500`                              | `#64748B`                         | Slate Tech: borders, icons, secondary metadata             |
| Secondary Surface      | `secondary-50` / `secondary-100`             | `#F8FAFC` / `#F1F5F9`             | Page background and light surface bands                    |
| Secondary Text         | `secondary-600` / `secondary-900`            | `#475569` / `#0F172A`             | Body copy on light backgrounds (WCAG AA compliant)         |
| Accent                 | `accent-500`                                 | `#E38B29`                         | Safety Amber: primary CTA fill and active nav indicator    |
| Accent Text (light bg) | `accent-700` / `accent-800`                  | `#B45309` / `#92400E`             | Amber links and status text on white/light surfaces        |
| Success                | `success-50` / `success-500` / `success-700` | `#F0FDF4` / `#22C55E` / `#15803D` | Active Contract, approved Booking, completed Payment       |
| Warning                | `warning-50` / `warning-500` / `warning-700` | `#FFFBEB` / `#F59E0B` / `#B45309` | Pending signature, pending Booking, awaiting Payment       |
| Error                  | `error-50` / `error-500` / `error-700`       | `#FFF1F2` / `#F43F5E` / `#BE123C` | Validation errors, failed requests, destructive actions    |
| Info                   | `info-50` / `info-500` / `info-700`          | `#EFF6FF` / `#3B82F6` / `#1D4ED8` | Neutral informational callouts                             |

### WCAG AA Contrast Rules

- Normal text (`< 18px`): minimum contrast ratio `4.5:1`.
- Large text (`>= 18px` bold or `>= 24px`): minimum contrast ratio `3:1`.
- **On `bg-accent-500` (`#E38B29`):** use `text-primary-900` (`#030811`) or `text-primary-500` (`#0B2147`). Never use white text on `bg-accent-500`.
- **On white / `secondary-50` (including the Light Rail dashboard sidebar):** use `text-secondary-600` (`#475569`) or darker for readable body/nav/caption copy, and `text-accent-700` (`#B45309`) or darker for amber text. Reserve `secondary-400` for decorative icons or borders.
- **On dark surfaces (`bg-secondary-950` / `bg-primary-900`):** use `text-secondary-300` (`#CBD5E1`) or `text-secondary-400` (`#94A3B8`) for muted text.

## Typography

Loaded via `next/font/google` in `src/app/layout.tsx` with `display: 'swap'`. To avoid cyclic CSS variable references in Tailwind v4, `next/font` variables use distinct names (`--font-inter`, `--font-plus-jakarta-sans`, `--font-ibm-plex-mono`) and are mapped once in `@theme inline` inside `src/app/globals.css`:

| Tailwind Font Token                 | Source Variable (`layout.tsx`) | Typeface            | Rationale (R-06 / R-31)                                                                             |
| ----------------------------------- | ------------------------------ | ------------------- | --------------------------------------------------------------------------------------------------- |
| `--font-heading` / `--font-display` | `--font-plus-jakarta-sans`     | `Plus Jakarta Sans` | Crisp geometric sans with strong Indonesian glyph coverage for editorial headings and legal clarity |
| `--font-sans`                       | `--font-inter`                 | `Inter`             | High legibility at small sizes for dense forms, Contract clauses, and dashboard tables              |
| `--font-mono`                       | `--font-ibm-plex-mono`         | `IBM Plex Mono`     | True monospace for currency amounts (`Rp`), dates, IDs, status codes, and structured labels         |

## Layout, Radius, Elevation, and Dose Caps

- **Radius:** Buttons/inputs `rounded` or `rounded-lg` (`6px-8px`); cards/panels `rounded-xl` or `rounded-2xl` (`12px-16px`). Reserve `rounded-full` strictly for avatars, small status indicators, and switches.
- **Elevation (R-12):** Flat bordered surfaces (`border-secondary-200`) by default; use `shadow-sm` or `shadow-premium` only to elevate interactive dialogs, sticky toolbars, or the hero visual frame.
- **Glassmorphism (R-10):** Cap blur at 0-1 elements per view. Use solid surfaces for navbars, sidebars, cards, and modals.
- **Glow (R-13):** Zero decorative background glows or pulsing status halos.
- **Icons (R-04):** Use relevant domain icons from `lucide-react` marked `aria-hidden="true"` when decorative or inside labeled buttons. No decorative emojis in UI controls.

## Decision Log (R-31)

| Decision                                 | One-line reason                                                                    |
| ---------------------------------------- | ---------------------------------------------------------------------------------- |
| Corporate Navy `#0B2147`                 | Communicates legal authority and financial custody for Deposit protection          |
| Safety Amber `#E38B29`                   | Provides a single deliberate accent to spotlight the primary action on each screen |
| Dark text on Amber buttons               | Meets WCAG AA contrast (`>= 4.5:1`) where white on Amber fails                     |
| `IBM Plex Mono` for `--font-mono`        | Aligns currency (`Rp`), dates, and status codes cleanly in a true monospace face   |
| Distinct `next/font` variable names      | Prevents cyclic CSS custom property references with Tailwind v4 `@theme inline`    |
| Light Rail dashboard sidebar             | Keeps shell consistent with light editorial pages and `DESIGN.md` calm character   |
| `MOTION 1` (hover/focus only)            | Suits a calm LegalTech workflow and prevents distracting endless animation loops   |
| 4-stage workflow band on landing         | Explains real Contract/Inspection/Escrow/Dispute flow without inventing statistics |
| Global `cursor: pointer` / `not-allowed` | Gives consistent interaction affordances across native and ARIA controls           |
