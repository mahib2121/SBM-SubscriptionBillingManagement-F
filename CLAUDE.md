# Ledgerly frontend — guide for Claude Code

@AGENTS.md

Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind 4, shadcn-style UI on Radix,
TanStack Query v5, TanStack Table v9, React Hook Form + Zod 4, Zustand, date-fns-tz, sonner,
gsap, lenis, next-themes.

## Sources of truth

- `Frontend Implementation Plan — Subscription Billing Platform (1).md` — the plan (routes, screens, rules).
- `apiendpoint.md` — the real API contract (envelope, errors, enums, endpoints).
- `src/features/README.md` — **coding conventions for feature folders. Read it before writing a feature.**
- Next.js 16 differs from older versions: read `node_modules/next/dist/docs/` before Next-specific code.
  `src/proxy.ts` replaces middleware.

## Structure

```
src/
├─ app/
│  ├─ (marketing)/   public home page at / — nav, sections, Lenis smooth scroll
│  ├─ (auth)/        login, register, onboarding — form + product picture, no sidebar
│  ├─ (public)/      pay/[token], payment/success|cancelled, invitations/accept — no login
│  ├─ (dashboard)/   sidebar + top bar + MerchantGate; every page wrapped in Suspense
│  └─ layout.tsx     fonts + AppProviders (Query, Tooltip, Toaster)
├─ features/<name>/  api.ts, hooks.ts, schemas.ts, types.ts, components/
├─ components/ui/    shadcn-style primitives (hand-written for Tailwind 4)
├─ components/shared/ DataTable, FilterBar, StatusBadge, Money, DateText, PageHeader,
│                    ConfirmDialog, FormDialog, RoleGate, EmptyState, ErrorState, ...
├─ components/layout/ sidebar, top bar, merchant switcher, sandbox badge, settings tabs
├─ lib/              api-client.ts, query-keys.ts, format.ts, errors.ts, utils.ts
├─ providers/        query-provider, app-providers, merchant-gate
├─ stores/           merchant-store.ts (merchantId + role, persisted)
├─ types/api.ts      ApiResponse, Meta, ApiError, Money, enums
└─ proxy.ts          redirect to /login when no auth cookie
```

## Rules

- API calls go through `api` from `@/lib/api-client` (base `/api/v1`, rewritten to Express by
  `next.config.ts`). Cookies are httpOnly; never store tokens. `X-Merchant-Id` is added automatically.
- Money is always a string from the API. Format with `Money` / `formatMoney`; never do float math.
- Dates display in the merchant's timezone via `DateText` / `formatDate`.
- Query keys start with `[merchantId, "<feature>", ...]` (`mk()` in `@/lib/query-keys`).
- Roles: `OWNER` and `ADMIN` only. Hide UI with `RoleGate`; the API is the real check.
- Stripe is the only gateway. No SSLCommerz/bKash/Nagad text in the UI, no gateway settings page.
- Visual style: neutral greys, one blue accent (`--primary`), no gradients, no emoji. Colours only from tokens, and every screen must work in light and dark. GSAP (from `@/lib/gsap`) and Lenis are for the home page only. See `UI_REDESIGN.md`.
- Client components start with `"use client"`. Avoid `any`.

## Commands

```bash
npm run dev        # http://localhost:3000 (backend expected at API_ORIGIN, default http://localhost:5000)
npm run lint
npm run typecheck  # tsc --noEmit
npm run test       # vitest
npm run build
```

`.env.local`: `API_ORIGIN`, `NEXT_PUBLIC_API_URL=/api/v1`, `NEXT_PUBLIC_APP_URL`.
