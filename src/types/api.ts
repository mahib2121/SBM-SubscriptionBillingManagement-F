/**
 * Shared API types, copied from apiendpoint.md "Common rules" and "Enums".
 * Feature-specific response types live in `src/features/<feature>/types.ts`.
 */

export interface Meta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/** Success envelope: `{ success, statusCode, message, data, meta? }` */
export interface ApiResponse<T> {
  success: true;
  statusCode: number;
  message: string;
  data: T;
  meta?: Meta;
}

export interface ApiFieldError {
  path: string;
  message: string;
}

/** Normal error envelope. `code` is missing on some errors (most auth errors). */
export interface ApiError {
  success: false;
  statusCode: number;
  code?: string;
  message: string;
  errors?: ApiFieldError[];
}

/** The 429 RATE_LIMITED error uses a different shape. */
export interface ApiRateLimitError {
  success: false;
  error: { code: string; message: string };
}

/** What a list hook returns after `unwrapList`. */
export interface Paginated<T> {
  data: T[];
  meta: Meta;
}

/** Common list query params. `page` default 1, `limit` default 20 (max 100). */
export interface PageParams {
  page?: number;
  limit?: number;
}

/** Money always arrives as a string with two decimals, e.g. "2500.00". Never a number. */
export type Money = string;

/** ISO 8601 UTC string, e.g. "2026-12-20T00:00:00.000Z". */
export type IsoDateString = string;

/** Date-only string sent to the API, "YYYY-MM-DD". */
export type DateOnlyString = string;

// ---- Enums -----------------------------------------------------------------

export const MERCHANT_ROLES = ["OWNER", "ADMIN"] as const;
export type MerchantRole = (typeof MERCHANT_ROLES)[number];

export const PLATFORM_ROLES = ["USER", "PLATFORM_ADMIN"] as const;
export type PlatformRole = (typeof PLATFORM_ROLES)[number];

export const INVITATION_STATUSES = ["PENDING", "ACCEPTED", "EXPIRED", "REVOKED"] as const;
export type InvitationStatus = (typeof INVITATION_STATUSES)[number];

export const BILLING_INTERVALS = ["DAY", "WEEK", "MONTH", "YEAR"] as const;
export type BillingInterval = (typeof BILLING_INTERVALS)[number];

export const SUBSCRIPTION_STATUSES = ["TRIALING", "ACTIVE", "PAST_DUE", "PAUSED", "CANCELED", "EXPIRED"] as const;
export type SubscriptionStatus = (typeof SUBSCRIPTION_STATUSES)[number];

export const SUBSCRIPTION_EVENT_TYPES = [
  "CREATED",
  "TRIAL_STARTED",
  "TRIAL_ENDED",
  "ACTIVATED",
  "RENEWED",
  "PAST_DUE",
  "PAUSED",
  "RESUMED",
  "PLAN_CHANGED",
  "CANCEL_SCHEDULED",
  "CANCELED",
  "EXPIRED",
] as const;
export type SubscriptionEventType = (typeof SUBSCRIPTION_EVENT_TYPES)[number];

export const INVOICE_STATUSES = ["DRAFT", "OPEN", "PARTIALLY_PAID", "PAID", "OVERDUE", "VOID"] as const;
export type InvoiceStatus = (typeof INVOICE_STATUSES)[number];

export const PAYMENT_STATUSES = ["PENDING", "SUCCEEDED", "FAILED", "REFUNDED"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const PAYMENT_GATEWAYS = ["MANUAL", "SSLCOMMERZ", "STRIPE"] as const;
export type PaymentGateway = (typeof PAYMENT_GATEWAYS)[number];

export const PAYMENT_METHODS = ["CARD", "BKASH", "NAGAD", "BANK_TRANSFER", "CASH", "CHEQUE"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

/** Manual payment methods offered in the "Record payment" dialog (plan 5.4). */
export const MANUAL_PAYMENT_METHODS = ["BANK_TRANSFER", "CASH", "CHEQUE"] as const satisfies readonly PaymentMethod[];
