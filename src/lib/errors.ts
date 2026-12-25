import { isAxiosError } from "axios";
import { toast } from "sonner";
import type { FieldValues, Path, UseFormSetError } from "react-hook-form";

import type { ApiError, ApiFieldError, ApiRateLimitError } from "@/types/api";

/** Normalised error every UI helper works with. */
export interface NormalizedApiError {
  status: number | null;
  code: string | null;
  message: string;
  fieldErrors: ApiFieldError[];
  /** True when the request never reached the API (offline, CORS, server down). */
  isNetworkError: boolean;
}

/** Friendlier text for known `code` values (plan 7.4 and sections 5–6). */
export const ERROR_MESSAGES: Record<string, string> = {
  MERCHANT_ACCESS_DENIED: "You no longer have access to this business. Switch to another business.",
  MERCHANT_ID_REQUIRED: "Pick a business first.",
  MERCHANT_NOT_FOUND: "This business could not be found.",
  INSUFFICIENT_ROLE: "Only the owner can do this.",
  CUSTOMER_EMAIL_EXISTS: "A customer with this email already exists.",
  CUSTOMER_NOT_FOUND: "Customer not found.",
  INVOICE_NOT_PAYABLE: "This invoice cannot be paid in its current state.",
  INVOICE_NOT_VOIDABLE: "Only open or overdue invoices with nothing paid can be voided.",
  INVOICE_BALANCE_CHANGED: "The amount due changed. Refresh and try again.",
  OVERPAYMENT: "Amount is more than what is owed.",
  CURRENCY_MISMATCH: "Pick a plan in the same currency.",
  PAYMENT_GATEWAY_UNAVAILABLE: "Online payment is not configured.",
  PAYMENT_PROCESSING: "Your payment is being confirmed. Refresh in a minute.",
  PAY_LINK_NOT_FOUND: "This payment link is not valid.",
  RATE_LIMITED: "Too many attempts. Try again shortly.",
  PLAN_INACTIVE: "This plan is archived. Pick an active plan.",
  SIMULATION_DISABLED: "Simulation is available only for sandbox businesses.",
  INVITATION_EMAIL_MISMATCH: "Log in with the email address the invitation was sent to.",
  MEMBER_ALREADY_EXISTS: "This person is already a member of this business.",
  INVITATION_NOT_PENDING: "This invitation has already been used or revoked.",
  INVITATION_EXPIRED: "This invitation has expired. Ask for a new one.",
};

const STATUS_FALLBACK: Record<number, string> = {
  401: "Your session has ended. Log in again.",
  403: "You do not have permission to do this.",
  404: "Not found.",
  429: ERROR_MESSAGES.RATE_LIMITED,
  500: "Something went wrong on our side. Try again.",
  502: "The service is unavailable right now. Try again shortly.",
  503: "The service is unavailable right now. Try again shortly.",
};

function isRateLimitShape(body: unknown): body is ApiRateLimitError {
  return (
    typeof body === "object" &&
    body !== null &&
    "error" in body &&
    typeof (body as { error: unknown }).error === "object" &&
    (body as { error: unknown }).error !== null
  );
}

function isApiErrorShape(body: unknown): body is ApiError {
  return typeof body === "object" && body !== null && "message" in body;
}

/** Read any thrown value into one shape. Handles both API error shapes (normal and 429). */
export function getApiError(err: unknown): NormalizedApiError {
  if (isAxiosError(err)) {
    const status = err.response?.status ?? null;
    const body: unknown = err.response?.data;

    if (!err.response) {
      return {
        status: null,
        code: null,
        message: "Cannot reach the server. Check your connection and try again.",
        fieldErrors: [],
        isNetworkError: true,
      };
    }

    if (isRateLimitShape(body)) {
      const code = body.error.code ?? null;
      return {
        status,
        code,
        message: body.error.message || (code && ERROR_MESSAGES[code]) || STATUS_FALLBACK[429],
        fieldErrors: [],
        isNetworkError: false,
      };
    }

    if (isApiErrorShape(body)) {
      return {
        status: body.statusCode ?? status,
        code: body.code ?? null,
        message: body.message || (status && STATUS_FALLBACK[status]) || "Something went wrong.",
        fieldErrors: Array.isArray(body.errors) ? body.errors : [],
        isNetworkError: false,
      };
    }

    return {
      status,
      code: null,
      message: (status && STATUS_FALLBACK[status]) || err.message || "Something went wrong.",
      fieldErrors: [],
      isNetworkError: false,
    };
  }

  if (err instanceof Error) {
    return { status: null, code: null, message: err.message, fieldErrors: [], isNetworkError: false };
  }
  return { status: null, code: null, message: "Something went wrong.", fieldErrors: [], isNetworkError: false };
}

/** The message to show a user: friendly text for known codes, else the API's message. */
export function getErrorMessage(err: unknown, fallback?: string): string {
  const e = getApiError(err);
  if (e.code && ERROR_MESSAGES[e.code]) return ERROR_MESSAGES[e.code];
  if (e.status && [502, 503].includes(e.status)) return STATUS_FALLBACK[e.status];
  return e.message || fallback || "Something went wrong.";
}

/** Codes that belong on a specific form field rather than in a toast. */
const CODE_TO_FIELD: Record<string, string> = {
  CUSTOMER_EMAIL_EXISTS: "email",
  MEMBER_ALREADY_EXISTS: "email",
};

/**
 * Put API field errors on React Hook Form fields.
 * Returns true if at least one error was placed on a field (so the caller can skip the toast).
 */
export function applyFieldErrors<T extends FieldValues>(
  err: unknown,
  setError: UseFormSetError<T>,
  knownFields?: readonly string[],
): boolean {
  const e = getApiError(err);
  let applied = false;
  for (const fe of e.fieldErrors) {
    const path = fe.path?.replace(/^body\./, "");
    if (!path) continue;
    if (knownFields && !knownFields.includes(path)) continue;
    setError(path as Path<T>, { type: "server", message: fe.message });
    applied = true;
  }
  if (e.code && CODE_TO_FIELD[e.code]) {
    const field = CODE_TO_FIELD[e.code];
    if (!knownFields || knownFields.includes(field)) {
      setError(field as Path<T>, { type: "server", message: ERROR_MESSAGES[e.code] ?? e.message });
      applied = true;
    }
  }
  return applied;
}

/** Toast an API error with friendly text. */
export function toastApiError(err: unknown, fallback?: string): void {
  toast.error(getErrorMessage(err, fallback));
}
