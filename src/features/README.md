# Feature conventions

Read this before adding or changing anything under `src/features/`. The plan
(`Frontend Implementation Plan — Subscription Billing Platform (1).md`) and the API contract
(`apiendpoint.md`) at the repo root are the source of truth.

## Folder layout

One folder per backend module. Pages in `src/app/(dashboard)/<route>/` stay thin: they render
components from the feature folder.

```
src/features/<feature>/
├─ api.ts        plain functions that call `api` (axios) and return unwrapped data
├─ hooks.ts      TanStack Query hooks + the feature's query-key factory
├─ schemas.ts    Zod form schemas (mirror the API's rules in apiendpoint.md)
├─ types.ts      response types (Money fields are `Money` = string)
└─ components/   tables, dialogs, detail views
```

Do not import from another feature's `components/`. Importing another feature's `hooks.ts`,
`api.ts` or `types.ts` is fine (e.g. subscriptions using `usePlans`).

## Calling the API (`@/lib/api-client`)

- `api` is the axios instance. `baseURL` is `/api/v1`; it sends cookies and `X-Merchant-Id`
  automatically and refreshes the token once on 401. Never set auth headers yourself.
- `unwrap(api.get<ApiResponse<T>>(url))` returns `data`.
- `unwrapList(api.get<ApiResponse<T[]>>(url, { params }))` returns `{ data, meta }` (`Paginated<T>`).
- `cleanParams(obj)` drops `undefined`/`null`/`""` before sending query params.
- Money goes to the API as a string with 2 decimals (`"2875.00"`). Date-only inputs are `YYYY-MM-DD`
  (`toDateOnly()` in `@/lib/format`). Never do float arithmetic on money.

## Query keys (`@/lib/query-keys`)

Every merchant-scoped key starts with `[merchantId, "<feature>", ...]`. Build them with `mk()`:

```ts
export const invoiceKeys = {
  all: (m: MerchantKey) => mk(m, "invoices"),
  list: (m: MerchantKey, f: InvoiceFilters) => mk(m, "invoices", "list", f),
  detail: (m: MerchantKey, id: string) => mk(m, "invoices", "detail", id),
};
```

Inside hooks use `useMerchantKey()`; inside mutation callbacks you may use `getMerchantKey()`.
Invalidate with the prefix: `qc.invalidateQueries({ queryKey: invoiceKeys.all(merchantId) })`.
Analytics keys are `mk(m, "analytics", ...)` so a simulation run can invalidate them.
Switching merchant calls `queryClient.clear()`, so you never need to handle that yourself.

## Example: list page

```tsx
// features/invoices/api.ts
export const invoiceApi = {
  list: (f: InvoiceFilters) => unwrapList(api.get<ApiResponse<Invoice[]>>("/invoices", { params: cleanParams(f) })),
  get: (id: string) => unwrap(api.get<ApiResponse<Invoice>>(`/invoices/${id}`)),
  void: (id: string, reason?: string) => unwrap(api.post<ApiResponse<Invoice>>(`/invoices/${id}/void`, { reason })),
};

// features/invoices/hooks.ts
"use client";
export function useInvoices(filters: InvoiceFilters) {
  const m = useMerchantKey();
  return useQuery({
    queryKey: invoiceKeys.list(m, filters),
    queryFn: () => invoiceApi.list(filters),
    placeholderData: keepPreviousData,
  });
}

// features/invoices/components/invoice-list.tsx
"use client";
const col = columnHelper<Invoice>();
const columns = col.columns([
  col.accessor("number", { header: "Number" }),
  col.display({ id: "status", header: "Status", cell: ({ row }) => <StatusBadge status={row.original.status} /> }),
  col.display({
    id: "total", header: "Total", meta: { className: "text-right" },
    cell: ({ row }) => <Money amount={row.original.total} currency={row.original.currency} />,
  }),
  col.display({ id: "due", header: "Due", cell: ({ row }) => <DateText value={row.original.dueDate} /> }),
]);

export function InvoiceList() {
  const params = useListParams(["customerId"]);          // page, limit, search, status, from, to, customerId
  const q = useInvoices(params);
  return (
    <div className="grid gap-4">
      <PageHeader title="Invoices" />
      <FilterBar searchPlaceholder="Search invoices" statusOptions={INVOICE_STATUSES} dateRange />
      <DataTable
        columns={columns}                                   // module scope or useMemo: must be stable
        data={q.data?.data}
        meta={q.data?.meta}
        isLoading={q.isLoading}
        isFetching={q.isFetching}
        error={q.error}
        onRetry={() => q.refetch()}
        rowHref={(i) => `/invoices/${i.id}`}
        itemLabel="invoices"
        empty={{ title: "No invoices yet", description: "Invoices appear when subscriptions bill." }}
      />
    </div>
  );
}
```

`useListParams` / `FilterBar` / `DataTable` all read and write the URL (`page`, `limit`, `search`,
`status`, `from`, `to`, plus any extra keys). Any filter change resets `page` to 1. For a custom
filter control call `useSetListParams()({ productId: id })` and pass `extraKeys={["productId"]}`
to `FilterBar` so "Clear" removes it. Components using these hooks must render under a Suspense
boundary; the dashboard layout already wraps every page in one.

## Example: mutation hook

```ts
export function useVoidInvoice(id: string) {
  const qc = useQueryClient();
  const m = useMerchantKey();
  return useMutation({
    mutationFn: (reason?: string) => invoiceApi.void(id, reason),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: invoiceKeys.all(m) });   // list + detail
      qc.invalidateQueries({ queryKey: mk(m, "analytics") });   // if totals change
      toast.success("Invoice voided");
    },
  });
}

// In a component:
<ConfirmDialog
  trigger={<Button variant="outline">Void</Button>}
  title="Void this invoice?"
  description="The customer can no longer pay it."
  destructive
  confirmLabel="Void invoice"
  reason={{ label: "Reason", maxLength: 500 }}
  onConfirm={(reason) => voidInvoice.mutateAsync(reason)}   // rejects → toast, dialog stays open
/>
```

Do not toast errors inside `onError` of a mutation that is used by `FormDialog` or `ConfirmDialog`;
those components already handle errors.

## Shared components (`@/components/shared/...`)

| Import | Use |
| --- | --- |
| `DataTable`, `columnHelper`, `DataTableColumn`, `DataTablePagination`, `TableLink` from `data-table` | Server-paged table. Column `meta: { className, headerClassName }` |
| `FilterBar` from `filter-bar` | Debounced search, status select, date range, URL-synced |
| `useListParams`, `useSetListParams`, `ListParams` from `use-list-params` | Read/write list URL params |
| `StatusBadge`, `statusTone` from `status-badge` | Any subscription/invoice/payment/member/invitation status |
| `Money` from `money` | `<Money amount="2875.00" currency="BDT" />`; currency defaults to merchant's |
| `DateText` from `date-text` | `<DateText value={iso} withTime />` in the merchant timezone |
| `PageHeader` from `page-header` | `title`, `description`, `breadcrumb=[{label, href}]`, `actions` |
| `ConfirmDialog` from `confirm-dialog` | Async confirm, `destructive`, optional `reason` textarea |
| `FormDialog` from `form-dialog` | RHF + Zod dialog; API `errors[]` land on fields |
| `RoleGate`, `useRole`, `useHasRole` from `role-gate` | `<RoleGate allow={["OWNER"]}>…</RoleGate>` |
| `EmptyState`, `ErrorState` | Consistent empty / error blocks (`ErrorState` has `onRetry`) |
| `PageSkeleton`, `DetailSkeleton`, `FullPageSkeleton` from `page-skeleton` | Loading placeholders |
| `CopyButton` from `copy-button` | Copy text (pay links) with a toast |
| `DescriptionList`, `DetailRow` from `description-list` | Key/value blocks on detail pages |

`FormDialog` example:

```tsx
<FormDialog
  trigger={<Button>New customer</Button>}
  title="New customer"
  schema={customerSchema}
  defaultValues={{ name: "", email: "" }}
  successMessage="Customer created"
  onSubmit={(values) => createCustomer.mutateAsync(values)}
>
  {(form) => (
    <FormField control={form.control} name="email" render={({ field }) => (
      <FormItem><FormLabel>Email</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
    )} />
  )}
</FormDialog>
```

## Errors (`@/lib/errors`)

- `getApiError(err)` → `{ status, code, message, fieldErrors, isNetworkError }`; reads both the normal
  shape and the 429 `{ error: { code, message } }` shape.
- `getErrorMessage(err)` → friendly text (known `code`s are mapped in `ERROR_MESSAGES`).
- `toastApiError(err, fallback?)` toasts it.
- `applyFieldErrors(err, form.setError, knownFields?)` puts `errors[]` (and `CUSTOMER_EMAIL_EXISTS`,
  `MEMBER_ALREADY_EXISTS`) on fields; returns `true` if anything was placed.
- Use `getApiError(err).code` to branch on specific codes (`CURRENCY_MISMATCH`, `OVERPAYMENT`, ...).

## Merchant, session, roles

- `useMerchant()` (`@/features/merchant/hooks`) → full merchant (`timezone`, `defaultCurrency`,
  `isSandbox`, ...). `useMerchantLocale()` gives `{ timezone, currency, isSandbox }` with defaults.
  `useUpdateMerchant()` for PATCH /merchant.
- `useMe()` (`@/features/auth/hooks`) → user + `memberships`.
- `useMerchantStore` (`@/stores/merchant-store`) holds `merchantId` and `role`. Prefer `useRole()`.
- OWNER only: edit merchant settings, invite / change role / remove members. Everything else: both roles.

## Formatting (`@/lib/format`)

`formatMoney`, `formatDate(iso, tz, withTime)`, `toDateOnly(date, tz)`, `formatInterval(count, interval)`
("every 3 months"), `formatIntervalShort` ("/ month"), `humanizeEnum("PAST_DUE")` ("Past due"),
`initials`. Enums and their value arrays (`INVOICE_STATUSES`, ...) live in `@/types/api`.

## Definition of done

Uses the shared components above; loading, empty and error states; API field errors on the right
inputs; `RoleGate` matches the API's role rules; mutations invalidate the right keys; works at
375 px; `npm run lint`, `npx tsc --noEmit`, `npm run test`, `npm run build` all pass.
