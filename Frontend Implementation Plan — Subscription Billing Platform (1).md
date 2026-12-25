# Frontend Implementation Plan — Subscription Billing Platform

Dec 25, 2026 · @Mahib

## 0. Version 2: decisions and starting from zero

Version 2 rebuilds the frontend from an empty folder against the backend as it is on GitHub `dev` (commit `712ba43`). Stripe is the only gateway, there are two roles, Next.js 16 is used, and API calls go through a Next.js rewrite so auth cookies work in every browser.

### 0.1 What changed since version 1

| Topic | Version 1 | Version 2 |
| --- | --- | --- |
| Payment gateway | SSLCommerz planned, Stripe server-side | **Stripe Checkout only**. No gateway settings page, no SSLCommerz, bKash or Nagad text in the UI |
| Roles | OWNER, ADMIN (some code had Finance, Viewer) | **OWNER and ADMIN only** |
| Framework | Next.js 15, `middleware.ts` | **Next.js 16**, `src/proxy.ts`, Tailwind 4, Zod 4 |
| API calls | Browser calls the API domain directly | Browser calls **`/api/v1` on the frontend**, and a Next.js rewrite forwards it to Express. Cookies become first-party, so Safari and Chrome do not block them |
| Stripe return pages | `/pay/[token]/success` (guess) | **`/payment/success?session_id=…`** and **`/payment/cancelled`**, as set in the backend `.env` |
| Pay page response | Nested `invoice`, `payable` | Flat object with `canPay` (code on `dev`) |
| Backend coverage | All endpoints assumed ready | 7 endpoints in `apiendpoint.md` are **not pushed** to `dev` yet (see 0.4) |

### 0.2 Before you start

If the old local folder held uncommitted work (pay page, onboarding, invitations, simulation, change-plan), check VS Code’s **Timeline / Local History** and the Recycle Bin before rebuilding. From now on, push to a branch at the end of every day.

### 0.3 Set up the project

1. **Create the app** in the cloned repo folder (or a new one):

   ```bash
   npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --turbopack --import-alias "@/*"
   ```
2. **Add the UI kit:**

   ```bash
   npx shadcn@latest init
   npx shadcn@latest add button input label textarea form dialog sheet select table tabs badge card dropdown-menu tooltip popover command calendar skeleton separator avatar sonner switch radio-group
   ```
3. **Add the libraries:**

   ```bash
   npm i @tanstack/react-query @tanstack/react-query-devtools @tanstack/react-table axios react-hook-form zod @hookform/resolvers recharts date-fns date-fns-tz lucide-react
   npm i -D vitest @testing-library/react @testing-library/jest-dom jsdom @playwright/test
   ```
4. **Environment** (`.env.local`, never committed):

   ```bash
   API_ORIGIN=http://localhost:5000
   NEXT_PUBLIC_API_URL=/api/v1
   ```
5. **Rewrite** in `next.config.ts`, so `/api/v1/*` on the frontend is forwarded to Express:

   ```ts
   const nextConfig = {
     async rewrites() {
       return [{ source: "/api/v1/:path*", destination: `${process.env.API_ORIGIN}/api/v1/:path*` }];
     },
   };
   export default nextConfig;
   ```
6. **Backend `.env`** must have `FRONTEND_URL=http://localhost:3000`, `PAY_PAGE_URL=http://localhost:3000/pay`, `STRIPE_SUCCESS_URL=http://localhost:3000/payment/success?session_id={CHECKOUT_SESSION_ID}` and `STRIPE_CANCEL_URL=http://localhost:3000/payment/cancelled`.
7. **Add `CLAUDE.md`** (the Claude Code guide) to the repo root and set `"name": "ledgerly-frontend"` in `package.json`.
8. **Add CI**: a GitHub Action that runs `npm run lint`, `npx tsc --noEmit` and `npm run build` on every pull request.
9. Commit on `feat/foundation` and push.

### 0.4 Build order

Build against what the backend serves today first. The screens marked ⚠️ call endpoints that are documented but not on GitHub `dev`; build them last, after the backend owner pushes them.

| Phase | Screens | Backend on `dev` |
| --- | --- | --- |
| A. Foundation | Root layout, providers, API client, `proxy.ts`, shared components, login, register, merchant switcher | ✅ |
| B. Catalog and billing | Products, plans, customers, subscriptions (create, cancel, pause, resume), invoices (list, detail, PDF, send, void), payments list | ✅ |
| C. Getting paid | Copy pay link, public pay page, `/payment/success`, `/payment/cancelled` | ✅ |
| D. Dashboard and team | Dashboard and analytics, merchant settings, team members | ✅ |
| E. Waiting on backend | Onboarding (`POST /merchants`), invitation accept, change plan, record manual payment, simulation panel, activity log, pay page PDF | ⚠️ not pushed |
| F. Quality | Vitest for money and permissions, Playwright demo flow, mobile check | – |

Until onboarding exists, create a user’s first merchant with the backend seed script or by hand in Prisma Studio.

## 1. Overview and tech stack

The frontend is one Next.js app with two halves: a logged-in merchant dashboard that calls every `/api/v1` endpoint with `X-Merchant-Id`, and two public pages (pay page and invitation accept) that need no login. It never calculates money; it only formats the strings the API returns.

| Layer | Choice | Why |
| --- | --- | --- |
| Framework | Next.js 16 (App Router, Turbopack), TypeScript, React 19 | Matches the design doc; route groups separate public and dashboard pages |
| Styling and UI | Tailwind CSS + shadcn/ui (Radix) | Ready-made accessible table, dialog, form, select, toast components |
| Server state | TanStack Query v5 | Caching, refetch after mutations, pagination, loading and error states |
| Forms | React Hook Form + Zod (`@hookform/resolvers`) | Same validation rules as the API’s Zod schemas |
| HTTP | Axios instance with interceptors | Adds `X-Merchant-Id`, sends cookies, refreshes the token on 401 |
| Tables | TanStack Table + shadcn `DataTable` | Server-side paging with `page` / `limit` / `meta` |
| Charts | Recharts | MRR line chart and churn bar chart |
| Dates | date-fns + date-fns-tz | Show API UTC dates in the merchant’s timezone |
| Client state | Zustand (small) | Only the selected merchant id and UI state; everything else lives in TanStack Query |
| Icons, toasts | lucide-react, sonner |  |
| Testing | Vitest + React Testing Library, Playwright for the end-to-end demo flow |  |

**Environment variables**

| Variable | Example | Use |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | `/api/v1` | API base path, forwarded to Express by the rewrite in section 0.3 (set API\_ORIGIN too) |
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3000` | Must equal the backend’s `FRONTEND_URL` (CORS with credentials); the backend’s `PAY_PAGE_URL` is this plus `/pay` |

## 2. Project structure

Code is grouped by feature, mirroring the backend modules, so each developer owns one folder under `features/` plus its pages.

```
sbm-frontend/
├─ src/
│  ├─ app/
│  │  ├─ (auth)/                 # no sidebar
│  │  │  ├─ login/page.tsx
│  │  │  ├─ register/page.tsx
│  │  │  └─ onboarding/page.tsx  # POST /merchants when the user has no merchant
│  │  ├─ (public)/               # no login
│  │  │  ├─ pay/[token]/page.tsx
│  │  │  ├─ payment/success + payment/cancelled  # Stripe return pages
│  │  │  └─ invitations/accept/page.tsx
│  │  ├─ (dashboard)/            # sidebar + top bar, login required
│  │  │  ├─ layout.tsx           # loads /auth/me, merchant switcher
│  │  │  ├─ dashboard/page.tsx
│  │  │  ├─ products/ …          # list, [id]
│  │  │  ├─ plans/ …
│  │  │  ├─ customers/ …         # list, [id]
│  │  │  ├─ subscriptions/ …     # list, new, [id]
│  │  │  ├─ invoices/ …          # list, [id]
│  │  │  ├─ payments/page.tsx
│  │  │  ├─ activity/page.tsx
│  │  │  └─ settings/            # merchant, team, simulation
│  │  ├─ layout.tsx              # QueryClientProvider, Toaster, theme
│  │  └─ not-found.tsx
│  ├─ features/                  # one folder per backend module
│  │  └─ subscriptions/
│  │     ├─ api.ts               # plain functions that call axios
│  │     ├─ hooks.ts             # useSubscriptions, useCancelSubscription …
│  │     ├─ schemas.ts           # Zod form schemas
│  │     ├─ types.ts             # response types
│  │     └─ components/          # SubscriptionTable, CancelDialog …
│  ├─ components/
│  │  ├─ ui/                     # shadcn components
│  │  └─ shared/                 # DataTable, StatusBadge, Money, PageHeader, RoleGate …
│  ├─ lib/
│  │  ├─ api-client.ts           # axios instance + interceptors
│  │  ├─ query-keys.ts           # every TanStack Query key in one place
│  │  ├─ format.ts               # money, dates, statuses
│  │  └─ errors.ts               # API error → message mapping
│  ├─ stores/merchant-store.ts   # selected merchant id (persisted)
│  ├─ types/api.ts               # ApiResponse<T>, ApiError, Meta, enums
│  └─ proxy.ts                   # Next.js 16: redirects to /login when no cookie
├─ .env.local
└─ package.json
```

**Shared types** (`types/api.ts`), copied from the API doc’s common rules and enums:

```ts
export interface ApiResponse<T> { success: true; statusCode: number; message: string; data: T; meta?: Meta }
export interface Meta { page: number; limit: number; total: number; totalPages: number }
export interface ApiError { success: false; statusCode: number; code?: string; message: string; errors?: { path: string; message: string }[] }
export type MerchantRole = "OWNER" | "ADMIN";
export type SubscriptionStatus = "TRIALING" | "ACTIVE" | "PAST_DUE" | "PAUSED" | "CANCELED" | "EXPIRED";
export type InvoiceStatus = "DRAFT" | "OPEN" | "PARTIALLY_PAID" | "PAID" | "OVERDUE" | "VOID";
export type Money = string; // always "2500.00" from the API, never a number
```

## 3. Auth, merchant switching and the API client

The browser keeps the tokens only in the httpOnly cookies the API sets, never in localStorage; the frontend’s job is to send cookies, attach `X-Merchant-Id`, and retry once after a refresh.

### 3.1 Login flow

1. **Register** (`POST /auth/register`) or **login** (`POST /auth/login`) with `withCredentials: true`. The API sets the `accessToken` and `refreshToken` cookies. Ignore the tokens in the body.
2. Call `GET /auth/me`. It returns the user and `memberships[]`.
3. **No memberships** → go to `/onboarding`, which calls `POST /merchants` (name, currency, timezone, VAT rate), then `GET /auth/me` again.
4. **One or more memberships** → pick the saved merchant id from the store if it is still in the list, otherwise the first one, then go to `/dashboard`.
5. **Logout** → `POST /auth/logout`, clear the merchant store and the query cache, go to `/login`.

### 3.2 API client (`lib/api-client.ts`)

```ts
import axios from "axios";
import { useMerchantStore } from "@/stores/merchant-store";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  withCredentials: true, // send the httpOnly cookies
});

api.interceptors.request.use((config) => {
  const merchantId = useMerchantStore.getState().merchantId;
  if (merchantId) config.headers["X-Merchant-Id"] = merchantId;
  return config;
});

let refreshing: Promise<void> | null = null;

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    const isAuthCall = original?.url?.startsWith("/auth/");
    if (error.response?.status === 401 && !original._retry && !isAuthCall) {
      original._retry = true;
      refreshing ??= api.post("/auth/refresh-token").then(() => {}).finally(() => (refreshing = null));
      try {
        await refreshing;          // one refresh for many parallel 401s
        return api(original);      // retry with the new cookie
      } catch {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  },
);
```

The refresh token rotates, and reusing an old one logs the user out everywhere, so only one refresh may run at a time; the shared `refreshing` promise makes sure of that.

### 3.3 Merchant switching

- `stores/merchant-store.ts` (Zustand + `persist`) holds `merchantId` and `role`.
- A merchant switcher in the top bar lists `memberships` from `/auth/me`. Switching sets the store and calls `queryClient.clear()` so no data from the other merchant stays on screen.
- Every query key starts with the merchant id, e.g. `[merchantId, "invoices", filters]`, as a second safety net.

### 3.4 Route protection and roles

- `src/proxy.ts` redirects `(dashboard)` routes to `/login` when the `accessToken` or `refreshToken` cookie is missing. Because every API call goes through the rewrite in section 0.3, the cookies belong to the frontend’s own domain, so `proxy.ts` can see them on any host.
- `RoleGate` hides buttons the role may not use. The API is still the real check (`403 INSUFFICIENT_ROLE`).

| Only OWNER sees | Everyone else (OWNER, ADMIN) |
| --- | --- |
| Edit merchant settings, invite / change role / remove members | Products, plans, customers, subscriptions, invoices, payments, analytics, simulation, activity |

## 4. Routes and pages

The app has 24 screens; each maps to endpoints that already exist in `apiendpoint.md`, but seven of them are not on GitHub dev yet (section 0.4, phase E).

| Route | Screen | API endpoints | Access |
| --- | --- | --- | --- |
| `/login` | Login form | `POST /auth/login`, `GET /auth/me` | Public |
| `/register` | Register form | `POST /auth/register` | Public |
| `/onboarding` | Create first merchant | `POST /merchants` | Login |
| `/dashboard` | KPI cards, MRR chart, churn chart, upcoming renewals, overdue | `GET /analytics/summary`, `/analytics/mrr`, `/analytics/churn`, `/analytics/renewals` | OWNER, ADMIN |
| `/products` | Product list + create dialog | `GET` / `POST /products` | Any member |
| `/products/[id]` | Product detail, its plans, edit, archive | `GET` / `PATCH` / `DELETE /products/:id` | Any member |
| `/plans` | Plan list (filter by product, interval, status) + create | `GET` / `POST /plans` | Any member |
| `/plans/[id]` | Plan detail, active subscription count, edit, archive | `GET` / `PATCH /plans/:id`, `POST /plans/:id/archive` | Any member |
| `/customers` | Customer list with search + create | `GET` / `POST /customers` | Any member |
| `/customers/[id]` | Profile, edit, subscriptions, invoices | `GET` / `PATCH /customers/:id`, `GET /customers/:id/subscriptions`, `GET /invoices?customerId=` | Any member |
| `/subscriptions` | List, filter by status / customer | `GET /subscriptions` | Any member |
| `/subscriptions/new` | Pick customer + plan, start date, skip trial | `GET /customers`, `GET /plans?status=active`, `POST /subscriptions` | OWNER, ADMIN |
| `/subscriptions/[id]` | Detail, timeline of events, invoices, actions | `GET /subscriptions/:id`, `cancel`, `pause`, `resume`, `change-plan` | Any member |
| `/invoices` | List, filter by status / dates / search | `GET /invoices` | Any member |
| `/invoices/[id]` | Invoice view, PDF, send, void, pay link, record payment | `GET /invoices/:id`, `/pdf`, `/send`, `/void`, `/pay-link`, `POST /invoices/:id/payments`, `GET /payments?invoiceId=` | Any member |
| `/payments` | Payment history with filters | `GET /payments` | OWNER, ADMIN |
| `/activity` | Audit trail with filters | `GET /activity` | OWNER, ADMIN |
| `/settings/merchant` | Merchant profile and billing settings | `GET` / `PATCH /merchant` | View: any member; edit: OWNER |
| `/settings/team` | Members, invite, change role, remove | `GET` / `POST /members`, `PATCH` / `DELETE /members/:id` | View: OWNER, ADMIN; edit: OWNER |
| `(no gateways page)` | Not built in v2: Stripe keys live on the server | `none` | OWNER |
| `/settings/simulation` | Simulated clock, advance days, run billing | `GET` / `POST` / `DELETE /simulation/clock`, `POST /simulation/run-billing` | OWNER, ADMIN |
| `/pay/[token]` | Public invoice and Pay button | `GET /pay/:token`, `POST /pay/:token/checkout (PDF link waits on backend)` | Public |
| `/payment/success, /payment/cancelled` | “Payment received” page after Stripe | `GET /pay/:token` with the token saved before redirect (poll until PAID) | Public |
| `/invitations/accept` | Show invite, then accept after login | `GET /invitations/:token`, `POST /invitations/accept` | Public, then login |

**Sidebar order:** Dashboard, Subscriptions, Customers, Invoices, Payments, Products, Plans, Activity, Settings. A “Sandbox” badge with the simulated date shows in the top bar when `merchant.isSandbox` is true.

## 5. Key screens in detail

These five screens carry the MVP demo; the others are standard list, detail and form pages built from the shared components in section 7.

### 5.1 Dashboard (`/dashboard`)

- **KPI cards** from `/analytics/summary`: MRR, ARR, active, trialing, past due, new this month, canceled this month, renewals in 30 days, overdue amount (count + money). Show `asOf` under the header (“as of 24 Jan 2027, simulated”).
- **MRR chart**: Recharts line chart from `/analytics/mrr?months=12`.
- **Churn chart**: bar chart of `churned` per month with `churnRate` in the tooltip; show “–” when `churnRate` is `null`.
- **Upcoming renewals**: table from `/analytics/renewals?days=30`, row links to the subscription.
- **Currency picker** when the merchant bills in more than one currency; passes `?currency=` to all four calls.
- Refetch all four after a simulation clock change (invalidate the `analytics` keys).

### 5.2 Subscription detail (`/subscriptions/[id]`)

- Header: customer, plan, status badge, amount per interval, next billing date. A banner shows `cancelAtPeriodEnd` (“Cancels on 3 Feb”) or `pendingPlan` (“Switches to Pro Yearly on 3 Feb”).
- **Actions**, shown only when the status allows them:

| Status | Buttons |
| --- | --- |
| TRIALING, ACTIVE | Pause, Change plan, Cancel |
| PAST\_DUE | Change plan, Cancel |
| PAUSED | Resume, Cancel (immediately only) |
| CANCELED, EXPIRED | none |

- **Cancel dialog**: radio “At period end” / “Immediately” + optional reason (max 500).
- **Change plan dialog**: lists active plans in the same currency only (the API returns `422 CURRENCY_MISMATCH` otherwise).
- **Timeline** of `events` (newest first) and an **invoices** table.

### 5.3 New subscription (`/subscriptions/new`)

- Searchable customer combobox (`GET /customers?search=`) with “+ New customer” inline dialog.
- Plan select (`GET /plans?status=active`), showing price, interval and trial days.
- Start date (default today) and “Skip trial” switch, shown only when the plan has trial days.
- A summary box explains the result before submit: “14-day trial, first invoice on 3 Jan” or “First invoice of 2,875.00 BDT is created now”.

### 5.4 Invoice detail (`/invoices/[id]`)

- Looks like a printed invoice: merchant and bill-to blocks, line items, subtotal, VAT, total, amount paid, **amount due**.
- Actions: **Download PDF** (fetch `/invoices/:id/pdf` as a blob, then save), **Send** (`/send`, toast “Sent to …”), **Copy pay link** (`<APP_URL>/pay/<payToken>`), **Void** (dialog with reason, only OPEN / OVERDUE with nothing paid), **Record payment**.
- **Record payment dialog**: amount (default = amount due, cannot exceed it), method (Bank transfer, Cash, Cheque), reference, note, paid date (not in the future). Send a fresh `Idempotency-Key` (`crypto.randomUUID()`) per dialog open, so a double click never records twice.
- Payments list for this invoice below (`GET /payments?invoiceId=`).

### 5.5 Simulation panel (`/settings/simulation`)

- Shows simulated “now” vs real time from `GET /simulation/clock`.
- Buttons: **+1 day**, **+7 days**, **+30 days** and a custom number (1–365) → `POST /simulation/clock`; **Run billing now**; **Reset to real time** (`DELETE`).
- After each call, show the run result (renewed, trials ended, invoices created, overdue, past due) and invalidate every query, because subscriptions, invoices and analytics all change.
- Hidden with an explanation when `isSandbox` is false (`422 SIMULATION_DISABLED`).

## 6. Public pages

Both public pages work without login, send no `X-Merchant-Id`, and show only what the API returns; the pay page never sends an amount.

### 6.1 Pay page (`/pay/[token]`)

1. Server component fetches `GET /pay/:token` (no cookies needed). `404 PAY_LINK_NOT_FOUND` → a plain “This payment link is not valid” page that reveals nothing else.
2. Shows merchant name and logo, invoice number, period, line items, subtotal, VAT, total, amount paid, **amount due**, due date and a status badge.
3. **Download PDF** is hidden until the backend pushes `GET /pay/:token/pdf`.
4. **Pay {amount due} {currency}** button appears only when `canPay` is true. It saves the token with `sessionStorage.setItem("lastPayToken", token)`, calls `POST /pay/:token/checkout` (no body), then sets `window.location.href = redirectUrl`.
5. When `canPay` is false: PAID → “Paid on {paidAt}, thank you”; VOID → “This invoice was cancelled”. When online payment is off: “Contact {merchant email} to pay by bank transfer”.
6. Errors on checkout: `409 PAYMENT_PROCESSING` → “Your payment is being confirmed, refresh in a minute”; `429 RATE_LIMITED` → “Too many attempts, try again shortly”; 502 / 503 → “Online payment is unavailable right now”.

### 6.2 After Stripe (`/payment/success and /payment/cancelled`)

Stripe sends the customer back before the webhook may have arrived, so this page polls `GET /pay/:token` every 2 seconds for up to 30 seconds. PAID → “Payment received”; still unpaid after 30 seconds → “Payment is being confirmed, you’ll get a receipt by email”. The page never marks anything paid itself.

Stripe returns to `/payment/success?session_id=...` or `/payment/cancelled`, the URLs set in the backend `.env`. The success page reads `lastPayToken` from `sessionStorage` to poll; without it, it shows the confirmation message straight away. The cancelled page links back to `/pay/<lastPayToken>`.

### 6.3 Invitation accept (`/invitations/accept?token=…`)

1. `GET /invitations/:token` shows “{inviter} invited you to {merchant} as {role}”. `EXPIRED` or `404` → explain and stop.
2. Not logged in → buttons “Log in” and “Create account”, which return here afterwards (`?next=` param). The account email must match the invited email.
3. Logged in → **Accept** calls `POST /invitations/accept { token }`, then `GET /auth/me`, selects the new merchant and opens the dashboard.
4. Map errors: `403 INVITATION_EMAIL_MISMATCH` (“Log in with {email}”), `409 MEMBER_ALREADY_EXISTS`, `409 INVITATION_NOT_PENDING`, `410 INVITATION_EXPIRED`.

## 7. Shared components, formatting and error handling

Build these once in week 1 so every feature page looks and behaves the same.

### 7.1 Shared components

| Component | What it does |
| --- | --- |
| `DataTable` | TanStack Table with server paging: reads `page` / `limit` from the URL, shows `meta.total`, empty state, loading skeleton |
| `FilterBar` | Search box (debounced 300 ms), status select, date range; writes to URL query params so filters survive a refresh |
| `StatusBadge` | One colour per status for subscriptions, invoices and payments (e.g. PAID green, OVERDUE red, TRIALING blue, PAUSED grey) |
| `Money` | Renders `"2875.00"` + currency as `৳2,875.00` / `BDT 2,875.00` |
| `DateText` | UTC string shown in the merchant’s timezone; `withTime` option |
| `PageHeader` | Title, breadcrumb, action buttons |
| `ConfirmDialog` | For archive, void, cancel, remove member |
| `FormDialog` | React Hook Form + Zod inside a shadcn dialog, shows field errors from the API’s `errors[]` |
| `RoleGate` | Renders children only for allowed roles |
| `EmptyState`, `ErrorState` | Consistent messages and a retry button |

### 7.2 Money and dates (`lib/format.ts`)

```ts
import { formatInTimeZone } from "date-fns-tz";

// Money arrives as a string. Format it; never do arithmetic with floats.
export const formatMoney = (amount: string, currency: string) =>
  new Intl.NumberFormat("en-BD", { style: "currency", currency, minimumFractionDigits: 2 }).format(Number(amount));

export const formatDate = (iso: string, tz = "Asia/Dhaka", withTime = false) =>
  formatInTimeZone(iso, tz, withTime ? "d MMM yyyy, h:mm a" : "d MMM yyyy");
```

- Take the timezone from `GET /merchant` (cached), not from the browser.
- Send amounts in forms as strings with 2 decimals (`"2875.00"`); the API accepts number or string.
- Date-only inputs (`paidAt`, invoice `from` / `to`) are sent as `YYYY-MM-DD`.

### 7.3 Data fetching pattern

```ts
// features/invoices/hooks.ts
export const useInvoices = (filters: InvoiceFilters) => {
  const merchantId = useMerchantStore((s) => s.merchantId);
  return useQuery({
    queryKey: [merchantId, "invoices", filters],
    queryFn: () => api.get("/invoices", { params: filters }).then((r) => r.data),
    placeholderData: keepPreviousData,
  });
};

export const useVoidInvoice = (id: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (reason: string) => api.post(`/invoices/${id}/void`, { reason }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [useMerchantStore.getState().merchantId, "invoices"] });
      toast.success("Invoice voided");
    },
  });
};
```

### 7.4 Error handling (`lib/errors.ts`)

- Read `error.response.data` as `ApiError`. Show `message` in a toast by default.
- `400` with `errors[]` → put each message on its form field with `setError(path, ...)`.
- `429` has a different shape (`{ error: { code, message } }`); read both shapes.
- Map common `code` values to friendlier text where needed:

| Code | Shown to the user |
| --- | --- |
| `MERCHANT_ACCESS_DENIED` | “You no longer have access to this business” + switch merchant |
| `INSUFFICIENT_ROLE` | “Only the owner can do this” |
| `CUSTOMER_EMAIL_EXISTS` | Field error on email |
| `INVOICE_NOT_PAYABLE`, `INVOICE_NOT_VOIDABLE` | Disable the action and explain why |
| `OVERPAYMENT` | “Amount is more than what is owed” |
| `CURRENCY_MISMATCH` | “Pick a plan in the same currency” |
| `PAYMENT_GATEWAY_UNAVAILABLE` | “Online payment is not configured” |

## 8. Build order and team split

Each developer builds the screens for the backend module they already own, after the frontend lead ships the shell in the first days; the full demo flow can run end to end after about two weeks.

| Owner | Frontend scope | Depends on |
| --- | --- | --- |
| Frontend lead (Dev 6) | Next.js setup, Tailwind + shadcn, layout, sidebar, top bar, merchant switcher, API client and refresh logic, shared components (section 7), login, register, onboarding, dashboard | Nothing (starts first) |
| Platform (Mahib) | Settings: merchant, team, invitation accept page, activity log, simulation panel | Shell, shared components |
| Catalog (Mahib) | Products and plans: lists, detail, create / edit dialogs, archive | Shell |
| Customers and subscriptions (Saleh) | Customer list and detail, new subscription flow, subscription list and detail with all actions | Shell, plans list |
| Invoicing (Tahsin) | Invoice list and detail, PDF download, send, void, copy pay link | Shell |
| Payments | Record payment dialog, payments page, public pay page, success and cancelled pages | Invoice detail page |
| Team (Zubayer) | Team members page, invite dialog, role change, remove | Shell |

### 8.1 Two-week plan

| Days | Deliverable |
| --- | --- |
| 1–2 | Repo, shell, API client, auth pages, onboarding, merchant switcher, shared components |
| 3–5 | Products, plans, customers, merchant settings, team page (all in parallel) |
| 6–8 | Subscriptions (new, list, detail, actions), invoice list and detail, simulation panel |
| 9–10 | Record payment, payments page, public pay page and success page, invitation accept |
| 11–12 | Dashboard charts and renewals, activity log |
| 13–14 | End-to-end demo test, empty and error states, mobile layout check, bug fixes |

### 8.2 Definition of done for a screen

- Uses the shared `DataTable`, `FormDialog`, `Money`, `DateText` and `StatusBadge`.
- Loading, empty and error states shown; API field errors land on the right inputs.
- Buttons hidden by `RoleGate` match the API’s role rules.
- Mutations invalidate the right queries, so lists update without a reload.
- Works at 375 px width.

### 8.3 Demo script (Playwright test)

1. Register, create merchant “Acme” (VAT 15%).
2. Create product and “Pro Monthly” plan (2,500 BDT, 14-day trial).
3. Create customer, subscribe them.
4. Simulation: advance 15 days → trial ends, invoice of 2,875.00 BDT appears.
5. Open the invoice, copy the pay link, pay on `/pay/[token]` with a Stripe test card.
6. Success page shows “Payment received”; invoice is PAID; dashboard MRR shows 2,500.00.

**Resolved in v2:** Stripe return URLs (section 6.2), cookies across domains (rewrite in section 0.3) and the gateway choice (Stripe only). **Still open:** who owns the payments screens, and when the backend pushes the seven phase E endpoints.
