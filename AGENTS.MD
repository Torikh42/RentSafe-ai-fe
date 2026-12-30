# AGENTS.MD: Architecture Rules & Golden Rules

> **IMPORTANT:** Authoritative architecture guide for all AI agents working in `RentSafe-ai-fe`. Read together with `DESIGN.md` before modifying code.

---

## 1. Overview

RentSafe AI Frontend is a **Next.js 16** application using the **App Router**, **React 19** (Server Components by default), **Tailwind CSS v4**, **Better Auth**, **TanStack Query v5**, **`@hey-api/openapi-ts`**, and **Sentry**.

Follow domain terminology from `../GLOSSARY.md`: **User**, **Tenant**, **Landlord**, **Admin**, **Property**, **Booking**, **Contract**, **Fairness Score**, **Inspection**, **Baseline Inspection**, **Check-out Inspection**, **Dispute**, **Mediation Round**, **Verdict**, **Deposit**, **Escrow**, **Settlement**, **Payment**.

---

## 2. Actual Route & Component Structure

### App Router (`src/app/`)

```
src/app/
├── layout.tsx                              # Root layout (fonts, QueryProvider, metadata)
├── globals.css                             # Tailwind v4 @theme token SSOT
├── page.tsx                                # Landing page
├── (auth)/
│   ├── login/page.tsx
│   └── register/page.tsx
├── (dashboard)/
│   ├── dashboard/page.tsx                  # Role-aware overview
│   ├── contracts/page.tsx
│   ├── contracts/[id]/page.tsx
│   ├── contracts/[id]/pay/page.tsx
│   ├── payments/page.tsx
│   ├── payments/escrow/[id]/page.tsx
│   ├── disputes/page.tsx
│   ├── disputes/[id]/page.tsx
│   └── landlord/
│       ├── bookings/page.tsx
│       ├── contracts/page.tsx
│       ├── properties/page.tsx
│       └── properties/[id]/inspect/page.tsx
└── properties/
    ├── page.tsx                            # Discovery list
    ├── [id]/page.tsx                       # SSR detail page
    └── [id]/book/page.tsx                  # Booking form
```

### Components (`src/components/`)

```
src/components/
├── ui/             # Base primitives (shadcn / Radix UI)
├── layout/         # Sidebar, MobileTopbar, AuthLoadingShell, SessionErrorFallback
├── navbar/         # DesktopNav, MobileMenuOverlay
├── dashboard/      # OverviewContent, stats, quick actions, risk/activity cards
├── contracts/      # ContractPaperViewer, AIAnalysisSummary, sticky actions
├── properties/     # Property cards, forms, booking action, inspection history
└── features/       # Domain slices: bookings, disputes, escrows, inspections,
                    # properties, property-discovery
```

### Server vs Client Components

- Default to **Server Components** for layout, static UI, metadata, and initial SSR data loading (`src/lib/server/`).
- Add `'use client'` only when a component needs browser APIs, React hooks, or interactive event handlers.

---

## 3. Golden Rules

### Rule 1: App Router Only
Keep all routes under `src/app/`.

### Rule 2: Server Components Default
Keep page wrappers and static chrome as Server Components; isolate interactivity into leaf Client Components.

### Rule 3: Data Fetching & API SDK Pattern
- **Server Components:** Use server helpers under `src/lib/server/` (e.g. `src/lib/server/property-detail.ts`).
- **Client Components:** Use the generated `@hey-api/openapi-ts` SDK (`src/lib/api/sdk.gen.ts`), configured once by `src/lib/api-config.ts` (`credentials: 'include'`, 30s timeout, `ApiError` normalization interceptor), wrapped inside TanStack Query hooks (`src/hooks/queries/`, `src/lib/query-keys.ts`, `src/lib/query-retry.ts`).
- **Syncing contracts:** Run `bun run api:sync` when backend OpenAPI changes; CI enforces `bun run openapi:check`. Never edit files under `src/lib/api/` by hand.

### Rule 4: Image Optimization
Use `next/image` with explicit dimensions or `fill` + `sizes`. Use `preload` (Next.js 16) for above-the-fold hero images.

```tsx
import Image from 'next/image';

<Image
  src="/property.jpg"
  alt="Property"
  width={800}
  height={600}
  preload
/>
```

### Rule 5: Navigation
Use `next/link` for internal navigation.

### Rule 6: Tailwind Class Ordering
Oxfmt (`sortTailwindcss` in `.oxfmtrc.json`) sorts Tailwind classes automatically when running `bun run format` or `bun run fl`.

### Rule 7: Design System SSOT
Single source of truth for colors, typography, contrast, and motion:
- `DESIGN.md` (visual direction, dial `ENERGY 2 / RHYTHM 2 / MOTION 1`, WCAG AA contrast rules)
- `src/app/globals.css` (`@theme` Tailwind v4 variables)
- `src/lib/colors.ts` (TypeScript tokens verified in sync by `tests/design-tokens.test.ts`)

Core palette: **Corporate Navy** (`primary-500: #0B2147`), **Safety Amber** (`accent-500: #E38B29`), and **Secondary Slate** (`secondary-500: #64748B`). Always use semantic tokens (`primary-*`, `secondary-*`, `accent-*`, `success-*`, `warning-*`, `error-*`, `info-*`), never raw Tailwind color classes (`red-*`, `green-*`, `emerald-*`, `amber-*`, `gray-*`). Keep zero em dashes in UI copy and `DESIGN.md`.

### Rule 8: Explicit Props & Strict TypeScript
Define explicit TypeScript interfaces for component props and avoid `any`. Typecheck runs with `tsgo --noEmit` (`bun run check`).

### Rule 9: Route Boundaries
Provide `loading.tsx`, `error.tsx`, and `not-found.tsx` at route segments where loading/failure states matter, and handle explicit loading/error-with-retry/empty states in client views.

### Rule 10: Environment & Observability
- Read public runtime env vars from `env` in `src/env.ts` (Zod-validated via `parseEnv`). Avoid reading raw `process.env` directly outside `src/env.ts` and Sentry config files.
- Sentry integration lives in `src/instrumentation.ts`, `src/instrumentation-client.ts`, `src/sentry.server.config.ts`, and `src/lib/observability/` (error reporter, policy, and tunnel helpers).

---

## 4. Auth & Access Guard Pattern

- **Client auth:** Use Better Auth client exported from `src/lib/auth-client.ts` (`authClient`, `useSession`, `signIn`, `signUp`, `signOut`), pointing to `env.NEXT_PUBLIC_API_URL` with cookie sessions.
- **Role-based gating:** Use `decideDashboardAccess`, `normalizeRole`, `isLandlordRoute`, and `isTransientSessionError` in `src/lib/auth/access-guard.ts` to protect `/dashboard` and `/landlord/*` routes cleanly (handling `loading`, `reverify`, `error`, `redirect`, and `allow`).

---

## 5. Form Pattern

Use controlled React state (or custom hooks like `src/hooks/use-auth-form.ts`) paired with **Zod** validation and explicit inline field errors. Keep form controls labeled (`<Label htmlFor>` or `aria-labelledby`), keyboard-accessible, and WCAG AA compliant (`jsx-a11y` lint rules are enforced as errors).

---

## 6. File Naming Conventions

| Type       | Pattern            | Example                         |
| ---------- | ------------------ | ------------------------------- |
| Pages      | `page.tsx`         | `src/app/properties/page.tsx`   |
| Layouts    | `layout.tsx`       | `src/app/(dashboard)/layout.tsx`|
| Loading    | `loading.tsx`      | `src/app/properties/loading.tsx`|
| Error      | `error.tsx`        | `src/app/properties/error.tsx`  |
| Not Found  | `not-found.tsx`    | `src/app/properties/[id]/not-found.tsx` |
| Components | `PascalCase.tsx`   | `PropertyBookingAction.tsx`     |
| Hooks      | `use-*.ts`         | `use-property-discovery.ts`     |
| Utils      | `kebab-case.ts`    | `dashboard-overview-state.ts`   |
| Tests      | `*.test.ts`        | `tests/design-tokens.test.ts`   |

---

## 7. Quality & Deployment Checklist

- [ ] `bun run lint` clean (`oxlint` with `typeAware: true` and `jsx-a11y: error`)
- [ ] `bun run format:check` clean (`oxfmt` with `sortTailwindcss`)
- [ ] `bun run check` clean (`tsgo --noEmit`)
- [ ] `bun run openapi:check` clean (`src/lib/api/` matches OpenAPI spec)
- [ ] `bun test` passes
- [ ] `bun run build` succeeds with `NEXT_PUBLIC_API_URL` configured
- [ ] Vercel env vars configured (`NEXT_PUBLIC_API_URL`, Midtrans, Sentry)

---

## Agent skills

### Issue tracker

Frontend issues and specs live in GitHub Issues on `Torikh42/RentSafe-ai-fe` via `github-mcp-server` or `gh`. See `docs/agents/issue-tracker.md`.

### Triage labels

Canonical 5-role triage label mapping (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context domain glossary (`../GLOSSARY.md`) and ADRs (`../docs/adr/`) at the workspace root. See `docs/agents/domain.md`.

---

**Last Updated:** 30 December 2026
