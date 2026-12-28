# Ledgerly — Subscription Billing Platform (Frontend)

## 1. Project Overview

### Live Links

- **Frontend Application:** [ledgerly-pixelhero.vercel.app](https://ledgerly-pixelhero.vercel.app)
- **Backend API:** [ledgerly-express-backend.vercel.app](https://ledgerly-express-backend.vercel.app)
- **Interactive API Documentation (Scalar / OpenAPI 3.1):** [ledgerly-express-backend.vercel.app/docs](https://ledgerly-express-backend.vercel.app/docs) ([raw spec](https://ledgerly-express-backend.vercel.app/openapi.json))

### Abstract

Ledgerly is a Next.js 16 multi-tenant subscription billing web application tailored for Bangladeshi SaaS and recurring-service businesses. Teams manage BDT product catalogs, recurring plans, VAT-inclusive invoices, Stripe Checkout links, manual bKash/Nagad payments, and MRR analytics from a calm, role-aware workspace, while end-customers review and pay invoices from public pay links without creating an account. Every page includes **Ledgerly AI**, a read-only trilingual (English, Bangla, and Banglish) voice-and-text assistant backed by Gemini tool calling.

---

## 2. User Journey by Role

### 2.1 Merchant Owner (`OWNER`)

```text
Landing (`/`) ──► Register or Continue with Google (`/register`, `/login`) ──► Create Workspace (`/onboarding`)
   ├──► Configure Business Profile, Currency (BDT), VAT Rate, and Invoice Prefix (`/settings/merchant`)
   ├──► Invite Admins via Email & Manage Team Roles (`/settings/team`)
   ├──► Create Products (`/products`) ──► Define Recurring Plans & Free Trials (`/plans`)
   ├──► Add Customers (`/customers`) ──► Start Subscriptions (`/subscriptions/new`)
   ├──► Share Public Pay Links, Download A4 PDFs, or Record bKash / Nagad / Bank Payments (`/invoices/[id]`)
   ├──► Advance Sandbox Simulation Clock (`+Days` / Custom Date) & Trigger Billing Runs (`/settings/simulation`)
   └──► Track MRR, Churn, Live Alert Bell, Activity Log (`/activity`) & Ask Ledgerly AI (voice or text)
```

### 2.2 Merchant Admin (`ADMIN`)

```text
Open Invitation Link (`/invitations/accept?token=...`) ──► Sign In / Create Account ──► Join Workspace
   ├──► Switch Between Assigned Merchant Workspaces from Sidebar Switcher
   ├──► Manage Products, Plans, Customers, and Subscription Lifecycle (Pause, Resume, Change Plan, Cancel)
   ├──► Generate Stripe Checkout Links, Record Offline Payments, and Void Unpaid Invoices
   ├──► Review Dashboard Revenue Cards, MRR Trend Chart, Upcoming Renewals, and Unread Deadline Alerts
   └──► Ask Ledgerly AI for Live Business Summaries (`RoleGate` hides Owner-only settings & team tabs)
```

### 2.3 Customer (Billed End-Client — No Login Required)

```text
Open Emailed Invoice Link (`/pay/[token]`) ──► SSR Public Invoice View (Line Items, VAT, Amount Due)
   ├──► Download Official A4 Invoice PDF
   ├──► Click "Pay Now" ──► Redirect to Hosted Stripe Checkout
   └──► Return to `/payment/success?session_id=...` ──► Instant Server Verification ──► Paid Receipt Card & PDF Download
```

### 2.4 Public Visitor & Platform Admin (`PLATFORM_ADMIN`)

```text
Public Visitor ──► Marketing Homepage (`/`) ──► Open "Ask Ledgerly AI" for Instant Trilingual Platform & Pricing FAQs

Platform Admin (`user.platformRole = PLATFORM_ADMIN`) ──► Authenticated user with platform-level operator role alongside merchant memberships
```

---

## 3. Project Specification

| Category | Technology |
| --- | --- |
| Core Framework | Next.js 16.5 (App Router, Turbopack), React 19 |
| Language | TypeScript 5 |
| Styling & Theme | Tailwind CSS 4, `next-themes` (Light & Dark mode with custom pill toggle) |
| UI Primitives | shadcn/ui, Radix UI, Lucide React, `cmdk`, Sonner toasts |
| Data Fetching & Tables | TanStack Query v5, TanStack Table v9, Axios (silent 401 refresh queue) |
| Client State | Zustand (`merchant-store` persisted active `merchantId`) |
| Forms & Validation | React Hook Form 7, `@hookform/resolvers`, Zod 4 |
| Authentication | First-party `HttpOnly` JWT cookies via Next.js proxy + `@react-oauth/google` |
| Charts & Motion | Recharts 3 (MRR trend), GSAP 3 + Lenis smooth scroll (marketing pages) |
| AI & Voice Input | Custom `src/LedgerlyAI/` drawer, Web Audio API voice-level visualizer, Gemini STT & tool-calling API |
| Date & Money Formatting | `date-fns` + `date-fns-tz` (merchant timezone), exact string-based `formatMoney` (no float math) |
| Testing & Deployment | Vitest 5, React Testing Library, Vercel Production |

---

## 4. Advanced Features

1. **First-Party Cookie Proxy & Silent Token Refresh**
   - **Problem:** Cross-origin deployments between Vercel domains break `SameSite` cookies, and concurrent dashboard requests firing on an expired 15-minute access token can cause race-condition logouts.
   - **Solution:** `next.config.ts` rewrites `/api/v1/*` to `${API_ORIGIN}/api/v1/*` so every browser request and cookie stays first-party. `api-client.ts` queues concurrent `401` responses behind a single `POST /api/v1/auth/refresh-token` flight and replays every queued request seamlessly.

2. **Multi-Workspace Switching with Scoped Cache Keys**
   - **Problem:** Switching from one business workspace to another must never flash stale invoices or MRR numbers from the previous tenant.
   - **Solution:** Every TanStack Query key is prefixed via `mk(merchantId, ...)` in `query-keys.ts`, and `api-client.ts` injects `X-Merchant-Id` automatically from Zustand. Switching merchants isolates and refreshes every dashboard view, notification badge, and AI session immediately.

3. **Server-Verified Stripe Checkout Return (`/payment/success`)**
   - **Problem:** Customers paying from either `/pay/[token]` or a dashboard-generated Stripe link need immediate confirmation without trusting query-string amounts or waiting on delayed webhooks.
   - **Solution:** `/payment/success` reads `?session_id=cs_...` and calls `POST /api/v1/pay/verify-session`, settling the payment against Stripe on the server, invalidating dashboard query caches, and rendering a full receipt card with **Go to Dashboard**, **View Invoice**, and **Download PDF** actions.

4. **Live Unread Alert Bell Across All Dashboards**
   - **Problem:** Operators need immediate visibility into overdue bills, trials ending within 5 days, upcoming renewals, and recent payments without polling heavy background queues.
   - **Solution:** `<DashboardNotifications />` in `TopBar` pairs `GET /api/v1/notifications` (60s auto-refresh + mutation invalidation) with per-merchant `localStorage` seen-ID tracking for instant read/unread counts and deep-link navigation.

5. **Role-Gated UI & URL-Synchronized Data Tables**
   - **Problem:** `ADMIN` members should not see `OWNER`-only controls, and filtered invoice/subscription views must be shareable via URL.
   - **Solution:** `<RoleGate allow={["OWNER"]}>` guards settings, team, and simulation actions in the UI (mirroring backend `checkRole`), while `useListParams` synchronizes search, status filters, and pagination directly with URL search params.

---

## 5. AI Feature Specification (Ledgerly AI)

All frontend AI components live in `src/LedgerlyAI/` and mount globally from the dashboard `TopBar` and public marketing navigation as a smooth right-hand drawer (`30%` viewport width on desktop, `90%` bottom sheet on mobile).

- **Dual Context Mode (Dashboard vs. Public Landing)**
  - Inside `(dashboard)`, `LedgerlyAiDrawer` connects to `POST /api/v1/ai/chat`, enabling live read-only retrieval across **21 `GET` tools** (MRR, churn, invoices, payments, customers, subscriptions, plans, activity logs, team, and simulation clock) with clickable source pills below each answer.
  - On public pages (`/`), it switches automatically to `POST /api/v1/ai/public-chat`, serving zero-token / low-token trilingual platform FAQs with starter prompt chips and zero access to private tenant data.
- **Live Voice Visualizer & Trilingual Speech-to-Text**
  - `useVoiceToText.ts` captures microphone input with `MediaRecorder` while sampling live RMS audio frequencies via Web Audio `AnalyserNode` to animate a responsive voice-level bar indicator.
  - Stopping recording displays a cancellable *"Converting speech to text..."* pill (`POST /api/v1/ai/transcribe`) that detects spoken **Bangla**, **English**, or **Banglish** and populates the input field for review before sending.

### Ledgerly AI Architecture Diagram

[![Ledgerly AI Architecture](files/LedgerlyAI.png)](files/LedgerlyAI.png)

Editable draw.io source: [files/LedgerlyAI.drawio](files/LedgerlyAI.drawio) (open at [app.diagrams.net](https://app.diagrams.net)).

---

## 6. Database Schema (ER Diagram)

Ledgerly's data model spans **18 PostgreSQL models** across Identity, Multi-Tenant Workspaces, Product Catalog, Subscriptions, Immutable Invoices, and Idempotent Payments. All money values cross the API boundary as two-decimal strings (`"6900.00"`) and are rendered on the frontend without floating-point arithmetic.

[![Ledgerly Entity Relationship Diagram](files/DatabaseSchema.png)](files/DatabaseSchema.png)

Editable draw.io source: [files/DatabaseSchema.drawio](files/DatabaseSchema.drawio) (open at [app.diagrams.net](https://app.diagrams.net)).

---

## 7. Folder Structure

```text
SBM-SubscriptionBillingManagement-F/
├── files/
│   ├── DatabaseSchema.drawio         # Editable draw.io ER diagram
│   ├── DatabaseSchema.png            # Rendered ER diagram
│   ├── DatabaseSchema.svg
│   ├── LedgerlyAI.drawio             # Editable draw.io AI architecture diagram
│   ├── LedgerlyAI.png                # Rendered AI architecture diagram
│   └── LedgerlyAI.svg
├── public/                           # Static brand & marketing assets
├── src/
│   ├── LedgerlyAI/                   # Global AI assistant drawer & voice input module
│   │   ├── LedgerlyAiDrawer.tsx      # Responsive 30% right drawer / 90% mobile bottom sheet
│   │   ├── MessageRenderer.tsx       # Structured markdown & clickable source citations
│   │   ├── api.ts                    # Chat, public-chat & audio transcription API calls
│   │   ├── types.ts
│   │   └── useVoiceToText.ts         # Web Audio level meter + cancellable Gemini STT hook
│   ├── app/                          # Next.js 16 App Router
│   │   ├── (auth)/                   # /login, /register, /onboarding
│   │   ├── (dashboard)/              # Authenticated tenant-scoped workspace shell
│   │   │   ├── activity/             # Audit log feed
│   │   │   ├── customers/            # Customer list & [id] detail view
│   │   │   ├── dashboard/            # KPI cards, MRR chart & upcoming renewals
│   │   │   ├── invoices/             # Invoice list & [id] document / manual payment / pay-link
│   │   │   ├── payments/             # Payment ledger & gateway status
│   │   │   ├── plans/                # Billing plans & [id] detail
│   │   │   ├── products/             # Product catalog & [id] plans
│   │   │   ├── settings/             # /merchant, /team, /simulation (Owner-gated)
│   │   │   ├── subscriptions/        # Subscription list, /new wizard & [id] lifecycle controls
│   │   │   └── layout.tsx            # Sidebar, TopBar, MerchantGate & LedgerlyAiDrawer
│   │   ├── (marketing)/              # Public landing page, GSAP hero, pricing & OpenGraph image
│   │   ├── (public)/                 # Unauthenticated customer & invite flows
│   │   │   ├── invitations/accept/   # Team invitation acceptance flow
│   │   │   ├── pay/[token]/          # SSR public invoice pay page
│   │   │   └── payment/              # /success verified receipt & /cancelled return view
│   │   ├── error.tsx                 # Global error boundary
│   │   ├── globals.css               # Monochrome neutral + single blue accent theme tokens
│   │   ├── layout.tsx                # Root providers & Geist font setup
│   │   └── not-found.tsx
│   ├── components/
│   │   ├── layout/                   # Sidebar, TopBar, MerchantSwitcher, SandboxBadge, UserMenu
│   │   ├── shared/                   # DataTable, FilterBar, Money, DateText, StatusBadge, RoleGate
│   │   └── ui/                       # shadcn/ui primitives, ThemeToggle & Notifications popover
│   ├── features/                     # Domain modules (api.ts, hooks.ts, schemas.ts, components/)
│   │   ├── activity/
│   │   ├── analytics/
│   │   ├── auth/
│   │   ├── customers/
│   │   ├── invitations/
│   │   ├── invoices/
│   │   ├── marketing/
│   │   ├── merchant/
│   │   ├── notifications/
│   │   ├── onboarding/
│   │   ├── pay/
│   │   ├── payments/
│   │   ├── plans/
│   │   ├── products/
│   │   ├── simulation/
│   │   ├── subscriptions/
│   │   └── team/
│   ├── lib/                          # Axios client + 401 refresh queue, formatMoney/Date, query-keys
│   ├── providers/                    # TanStack Query, Theme, Google OAuth, MerchantGate, Lenis
│   ├── stores/                       # Zustand persisted active merchant store
│   ├── types/                        # Shared TypeScript API contracts & status enums
│   └── proxy.ts                      # Route protection proxy
├── .env.example
├── components.json
├── next.config.ts                    # First-party /api/v1/* proxy rewrite to API_ORIGIN
├── package.json
├── tsconfig.json
└── vitest.config.ts
```

---

## 8. Local Setup & Commands

```bash
npm install
cp .env.example .env      # set API_ORIGIN=http://localhost:5000 (and optional NEXT_PUBLIC_GOOGLE_CLIENT_ID)
npm run dev               # start Next.js on http://localhost:3000
```

| Script | Description |
| --- | --- |
| `npm run dev` | Start Next.js 16 Turbopack dev server (`http://localhost:3000`) |
| `npm run build` | Create an optimized production build |
| `npm start` | Serve the production build |
| `npm run typecheck` | Run TypeScript check (`tsc --noEmit`) |
| `npm run lint` | Run ESLint checks |
| `npm test` | Run Vitest unit & component tests |
