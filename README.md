# RentSafe AI - Frontend

> **AI-assisted rental protection platform for boarding houses (`kos`) and apartments in Indonesia.**
> Bridges the justice gap where legal fees (IDR 5-15M) exceed typical security **Deposit** amounts (IDR 1-3M).

[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-blue)](<>)
[![Next.js](https://img.shields.io/badge/Framework-Next.js%2016-black)](<>)
[![React](https://img.shields.io/badge/React-19-61DAFB)](<>)
[![Tailwind CSS](https://img.shields.io/badge/Styling-Tailwind%20CSS%204-38B2AC)](<>)

---

## Problem & Solution

### The Problem

- **9.3M students** in Indonesia, roughly half renting `kos` or apartments
- **IDR 4.6T** in annual **Deposit** circulation without neutral custody
- **70-80% of rental disputes** involve withheld **Deposits** and missing move-in records
- **Justice gap:** Lawyer/court costs (IDR 5-15M) exceed typical **Deposit** values (IDR 1-3M)

### The Solution

1. **AI Smart Contracts** - Generate KUHPerdata-compliant **Contracts** with a **Fairness Score** (0-100)
2. **AI Property Inspection** - Gemini Vision analysis for **Baseline Inspection** (`pre`) and **Check-out Inspection** (`post`) comparison
3. **Smart Escrow** - **Deposit** and first-month rent safeguarded via Midtrans Snap with ledger-based **Settlement**
4. **Automated Dispute Resolution** - Bounded 2-round AI **Mediation Round** issuing structured **Verdicts** before **Admin** escalation
5. **Two-way Reputation & Subscriptions (Planned P2)** - Rating system and **Landlord** tier management (not yet implemented)

---

## Tech Stack

| Layer             | Technology                                                              | Purpose                                                 |
| ----------------- | ----------------------------------------------------------------------- | ------------------------------------------------------- |
| **Framework**     | [Next.js 16](https://nextjs.org) (App Router, Turbopack)                | RSC-first web app and route boundaries                  |
| **UI Library**    | [React 19](https://react.dev)                                           | Server and Client Components                            |
| **Styling**       | [Tailwind CSS v4](https://tailwindcss.com) + [`DESIGN.md`](./DESIGN.md) | Token SSOT (`Corporate Navy`, `Safety Amber`, `Slate`)  |
| **Language**      | TypeScript (strict, `tsgo`)                                             | Type safety                                             |
| **Auth**          | [Better Auth](https://www.better-auth.com) (`better-auth/react`)        | Cookie-based sessions (Google OAuth + email/password)   |
| **API & Cache**   | [TanStack Query v5](https://tanstack.com/query) + `@hey-api/openapi-ts` | Typed SDK generated from backend OpenAPI spec           |
| **UI State**      | [Zustand](https://zustand-demo.pmnd.rs/)                                | Local UI state (`src/store/ui-store.ts`)                |
| **Components**    | Radix UI / shadcn, `lucide-react`, `framer-motion`                      | Accessible UI primitives and restrained `MOTION 1`      |
| **Validation**    | [Zod](https://zod.dev) v4                                               | Runtime env validation (`src/env.ts`) and API schemas   |
| **Observability** | [Sentry](https://sentry.io) (`@sentry/nextjs`)                          | Client/server error tracking, policy, and tunnel helper |
| **Lint & Format** | Oxlint (`typeAware` + `jsx-a11y: error`) & Oxfmt (`sortTailwindcss`)    | Strict lint, accessibility, and class ordering          |
| **Testing**       | Bun test runner (`bun test`)                                            | Unit and contract tests in `tests/`                     |

---

## Documentation

| Document                                               | Purpose                                                      |
| ------------------------------------------------------ | ------------------------------------------------------------ |
| **[DESIGN.md](./DESIGN.md)**                           | Visual direction, color tokens, typography, contrast, motion |
| **[AGENTS.MD](./AGENTS.MD)**                           | Architecture rules and Golden Rules (SSOT for AI agents)     |
| **[GEMINI.MD](./GEMINI.MD)**                           | Concise Gemini quick reference                               |
| **[IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md)** | Implementation status and remaining P2 backlog               |
| **[../GLOSSARY.md](../GLOSSARY.md)**                   | Shared domain glossary across FE and BE                      |
| **[Geost_RentSafeAI.md](./Geost_RentSafeAI.md)**       | Historical product proposal (background and business model)  |

---

## Architecture

```
┌──────────────────────────────────────────────┐
│            FRONTEND (Vercel)                 │
│  Next.js 16 + React 19 + Tailwind CSS v4     │
│  Better Auth + TanStack Query + OpenAPI SDK  │
│  Sentry (@sentry/nextjs)                     │
│  ↓ All AI, DB, media, payment calls via BE   │
└──────────────┬───────────────────────────────┘
               │ REST API (CORS + cookies)
               ↓
┌──────────────────────────────────────────────┐
│       BACKEND (Cloudflare Workers)           │
│  Hono v4 + Better Auth + Hyperdrive          │
│  Sentry (@sentry/cloudflare) + evlog         │
│  ↓ Database → Neon PostgreSQL                │
│  ↓ Storage  → Cloudinary (signed)            │
│  ↓ Payment  → Midtrans Snap + SHA-512 hook   │
│  ↓ AI       → Google Gemini (3.x fallback)   │
└──────────────────────────────────────────────┘
```

### Project Structure

```
src/
├── env.ts                        # Zod-validated public runtime env (parseEnv)
├── instrumentation.ts            # Next.js server instrumentation hook (Sentry)
├── instrumentation-client.ts     # Client instrumentation hook (Sentry)
├── sentry.server.config.ts       # Sentry server initialization
├── app/
│   ├── layout.tsx                # Root layout (fonts, providers, metadata)
│   ├── globals.css               # Tailwind v4 @theme token SSOT
│   ├── page.tsx                  # Landing page
│   ├── (auth)/                   # login, register
│   ├── (dashboard)/              # dashboard, contracts, payments, disputes, landlord/*
│   └── properties/               # discovery list, [id] SSR detail, [id]/book
├── components/
│   ├── ui/                       # Base UI primitives (shadcn/Radix)
│   ├── layout/                   # Sidebar, MobileTopbar, AuthLoadingShell, error fallback
│   ├── navbar/                   # DesktopNav, MobileMenuOverlay
│   ├── dashboard/                # Overview header, stats, actions, activity cards
│   ├── contracts/                # ContractPaperViewer, AIAnalysisSummary, sticky actions
│   ├── properties/               # Cards, forms, booking actions, inspection history
│   └── features/                 # Domain slices (bookings, disputes, escrows,
│                                 # inspections, properties, property-discovery)
├── hooks/
│   ├── queries/                  # TanStack Query hooks wrapping generated SDK
│   └── use-*.ts                  # Auth form, debounce, hydration, object URLs, discovery
├── lib/
│   ├── api/                      # Generated @hey-api/openapi-ts SDK + Zod schemas
│   ├── api-config.ts             # Base URL, credentials, 30s timeout, ApiError interceptor
│   ├── api-error.ts              # Error normalization helpers
│   ├── auth-client.ts            # Better Auth React client (useSession, signIn, signOut)
│   ├── auth/access-guard.ts      # Role-based dashboard routing guard
│   ├── colors.ts                 # TypeScript color tokens synced with globals.css
│   ├── errors/                   # Shared API error classes
│   ├── observability/            # Sentry error reporter, policy, and tunnel helpers
│   ├── server/                   # Server-only data loaders (e.g. property-detail.ts)
│   ├── query-keys.ts             # TanStack Query key factory
│   ├── query-provider.tsx        # QueryClientProvider setup
│   └── query-retry.ts            # Retry policy helpers
├── store/
│   └── ui-store.ts               # Zustand UI store
└── types/                        # Domain TypeScript types
tests/                            # Bun unit and SSOT verification tests
```

---

## Getting Started

### Prerequisites

- [Bun](https://bun.sh/) 1.0+
- Backend API running locally on `http://localhost:8787` (see `../RentSafe-ai-be/`)

### 1. Install Dependencies

```bash
bun install
```

### 2. Setup Environment Variables

```bash
cp .env.example .env
```

Edit `.env` and set `NEXT_PUBLIC_API_URL` (defaults to `http://localhost:8787` in development; required in production).

### 3. Start Development Server

```bash
bun dev              # Runs on http://localhost:3000
```

---

## Development Commands

```bash
bun dev                  # Start Next.js dev server (port 3000)
bun run build            # Build production bundle
bun start                # Start production server
bun test                 # Run Bun test suite (tests/)
bun run lint             # Oxlint check (typeAware + jsx-a11y: error, --deny-warnings)
bun run format:check     # Oxfmt check (includes Tailwind class sorting)
bun run fl               # Lint --fix and format
bun run check            # tsgo --noEmit
bun run api:sync         # Sync OpenAPI spec from BE and regenerate src/lib/api
bun run openapi          # Regenerate src/lib/api from local OpenAPI input
bun run openapi:check    # Verify generated SDK has no uncommitted drift
```

### CI Pipeline (`.github/workflows/frontend.yml`)

Runs on pushes and PRs to `main`: `lint`, `format`, `typecheck`, `openapi-check`, `test`, and `build`.

---

## Environment Variables

Matches `.env.example` and `src/env.ts`:

| Variable                             | Description                                          | Required | Example / Default       |
| ------------------------------------ | ---------------------------------------------------- | -------- | ----------------------- |
| `NEXT_PUBLIC_API_URL`                | Backend API base URL                                 | Prod     | `http://localhost:8787` |
| `NEXT_PUBLIC_MIDTRANS_CLIENT_KEY`    | Midtrans Snap client key                             | Optional | `SB-Mid-client-...`     |
| `NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION` | Use Midtrans production Snap script (`true`/`false`) | Optional | `false`                 |
| `NEXT_PUBLIC_SENTRY_DSN`             | Sentry public DSN (no-op when empty)                 | Optional | `https://...`           |
| `NEXT_PUBLIC_SENTRY_ENVIRONMENT`     | `development`, `staging`, or `production`            | Optional | `development`           |
| `SENTRY_AUTH_TOKEN`                  | Build-time sourcemap upload token (Vercel/CI)        | Build    | -                       |
| `SENTRY_ORG`                         | Build-time Sentry org slug                           | Build    | `torikh-42`             |
| `SENTRY_PROJECT`                     | Build-time Sentry project slug                       | Build    | `rentsafe-ai-fe`        |

---

## Implementation Status & Routes

All core rental protection routes are implemented:

| Route                               | Page                                     | Status |
| ----------------------------------- | ---------------------------------------- | ------ |
| `/`                                 | Landing page                             | Live   |
| `/login`                            | Sign in (Google OAuth + email/password)  | Live   |
| `/register`                         | Sign up                                  | Live   |
| `/properties`                       | **Property** discovery & filters         | Live   |
| `/properties/[id]`                  | **Property** detail (SSR)                | Live   |
| `/properties/[id]/book`             | **Booking** request flow                 | Live   |
| `/dashboard`                        | Role-aware **Tenant**/**Landlord** hub   | Live   |
| `/contracts`                        | **Contract** list                        | Live   |
| `/contracts/[id]`                   | **Contract** viewer, signing, Fairness   | Live   |
| `/contracts/[id]/pay`               | **Escrow** payment (Midtrans Snap)       | Live   |
| `/payments`                         | **Payment** history                      | Live   |
| `/payments/escrow/[id]`             | **Escrow** detail & **Settlement**       | Live   |
| `/disputes`                         | **Dispute** list                         | Live   |
| `/disputes/[id]`                    | **Dispute** mediation, evidence, Verdict | Live   |
| `/landlord/properties`              | **Landlord** **Property** management     | Live   |
| `/landlord/properties/[id]/inspect` | **Baseline** / **Check-out Inspection**  | Live   |
| `/landlord/bookings`                | **Landlord** **Booking** approvals       | Live   |
| `/landlord/contracts`               | **Landlord** **Contract** management     | Live   |

Remaining P2 backlog: Two-way Reputation/Reviews, **Landlord** Subscriptions, AI chat UI. See [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md).

---

## Contributing

1. Read [AGENTS.MD](./AGENTS.MD) and [DESIGN.md](./DESIGN.md)
2. Check [../GLOSSARY.md](../GLOSSARY.md) for domain terms
3. Run `bun run lint && bun run format:check && bun run check && bun test && bun run openapi:check` before opening a PR
4. Open a pull request against `main`

---

## License

Proprietary - RentSafe AI © 2026
