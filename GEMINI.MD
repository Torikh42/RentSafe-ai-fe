# GEMINI.MD: RentSafe AI Frontend Quick Reference

Authoritative architecture rules live in **[AGENTS.MD](./AGENTS.MD)** and visual/token rules live in **[DESIGN.md](./DESIGN.md)**. Read both before editing code.

## Reference Pointers

- Architecture & Golden Rules (SSOT): `AGENTS.MD`
- Design system, palette, typography, contrast, motion (SSOT): `DESIGN.md`
- Implementation status & P2 backlog: `IMPLEMENTATION_PLAN.md`
- Domain glossary: `../GLOSSARY.md`
- ADRs: `../docs/adr/`
- Agent workflows: `docs/agents/issue-tracker.md`, `docs/agents/triage-labels.md`, `docs/agents/domain.md`

## Stack Summary

- **Framework:** Next.js 16 (App Router, Turbopack) + React 19 (RSC default)
- **Styling:** Tailwind CSS v4 with semantic tokens (`Corporate Navy #0B2147`, `Safety Amber #E38B29`, `Secondary Slate #64748B`)
- **Auth:** Better Auth client (`src/lib/auth-client.ts`) + RBAC guard (`src/lib/auth/access-guard.ts`)
- **API & State:** `@hey-api/openapi-ts` generated SDK (`src/lib/api/`), TanStack Query v5 (`src/hooks/queries/`), Zustand (`src/store/ui-store.ts`)
- **Validation & Env:** Zod v4, typed runtime config in `src/env.ts`
- **Observability:** Sentry (`@sentry/nextjs`) via `src/instrumentation*.ts` and `src/lib/observability/`
- **Quality & Tests:** Oxlint (`typeAware` + `jsx-a11y: error`), Oxfmt (`sortTailwindcss`), `tsgo`, Bun test runner (`tests/`)

## Styling Example (Semantic Tokens Only)

```tsx
import { cn } from '@/lib/utils';

interface ActionButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'accent' | 'danger';
}

export function ActionButton({
  variant = 'primary',
  className,
  ...props
}: ActionButtonProps) {
  return (
    <button
      className={cn(
        'rounded-lg px-4 py-2 font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none',
        variant === 'primary' &&
          'bg-primary-500 text-white hover:bg-primary-600 focus-visible:ring-primary-500',
        variant === 'accent' &&
          'bg-accent-500 text-primary-900 hover:bg-accent-600 focus-visible:ring-accent-500',
        variant === 'danger' &&
          'bg-error-600 text-white hover:bg-error-700 focus-visible:ring-error-500',
        className
      )}
      {...props}
    />
  );
}
```

## Environment Variables (`.env.example` / `src/env.ts`)

```env
NEXT_PUBLIC_API_URL=http://localhost:8787
NEXT_PUBLIC_MIDTRANS_CLIENT_KEY=
NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION=false
NEXT_PUBLIC_SENTRY_DSN=
NEXT_PUBLIC_SENTRY_ENVIRONMENT=development
# Build-time only:
SENTRY_AUTH_TOKEN=
SENTRY_ORG=torikh-42
SENTRY_PROJECT=rentsafe-ai-fe
```

## Commands

```bash
bun dev                  # Dev server (http://localhost:3000)
bun run build            # Production build
bun test                 # Unit & SSOT tests (tests/)
bun run lint             # Oxlint (typeAware + jsx-a11y: error, --deny-warnings)
bun run format:check     # Oxfmt check (sortTailwindcss)
bun run fl               # Lint --fix + format
bun run check            # tsgo --noEmit
bun run api:sync         # Sync OpenAPI spec from BE and regenerate src/lib/api
bun run openapi:check    # Verify src/lib/api has no drift
```

## Status Summary

- **Live:** Landing, Auth (`/login`, `/register`), Property discovery/SSR detail/booking, Dashboard, Contracts/signing/pay, Payments/Escrow/Settlement, Disputes/mediation/verdict, Landlord management & inspections, Waves 1-3 hardening (env, Sentry, RBAC, SSR, bundle slimming, `DESIGN.md` SSOT, WCAG AA a11y, lint/format).
- **Backlog (P2):** AI chat interface, two-way reputation/reviews, landlord subscriptions.

**Last Updated:** 30 December 2026
