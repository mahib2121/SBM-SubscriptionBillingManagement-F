import { isAxiosError } from "axios";
import type { ApiErrorPayload } from "@/lib/api/response";

export interface ApiFieldError {
  path?: string;
  message: string;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fieldErrors: ApiFieldError[];

  constructor(options: {
    status: number;
    code: string;
    message: string;
    fieldErrors?: ApiFieldError[];
  }) {
    super(options.message);
    this.name = "ApiError";
    this.status = options.status;
    this.code = options.code;
    this.fieldErrors = options.fieldErrors ?? [];
  }
}

const GENERIC_ERROR_MESSAGE = "Something went wrong. Please try again.";
const SERVER_ERROR_MESSAGE =
  "The billing service is temporarily unavailable. Please try again in a moment.";
const FEATURE_UNAVAILABLE_MESSAGE =
  "This feature is not available on the connected billing service yet.";

const DEFAULT_MESSAGES: Record<number, string> = {
  0: "Unable to reach the billing service. Check your connection and try again.",
  400: "The request was not valid. Please check the details and try again.",
  401: "Your session has expired. Please sign in again.",
  403: "You do not have permission to perform this action.",
  404: "We could not find the requested record.",
  409: "That change conflicts with an existing record.",
  422: "This action could not be completed because a business rule was not met.",
  429: "Too many requests. Please wait a moment and try again.",
  500: SERVER_ERROR_MESSAGE,
  502: SERVER_ERROR_MESSAGE,
  503: SERVER_ERROR_MESSAGE,
  504: SERVER_ERROR_MESSAGE,
};

const TECHNICAL_PATTERNS: RegExp[] = [
  /route not found/i,
  /cannot (get|post|put|patch|delete) /i,
  /<html|<!doctype/i,
  /prisma/i,
  /sql/i,
  /syntax/i,
  /stack trace/i,
  /\bTypeError\b|\bReferenceError\b|\bSyntaxError\b/,
  /unexpected token/i,
  /internal server error/i,
  /econnrefused|econnreset|enotfound|etimedout/i,
  /malformed json/i,
  /validation failed/i,
  /duplicate key error/i,
  /foreign key constraint/i,
  /database server/i,
  /query execution/i,
  /an operation failed because/i,
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function safeFieldMessage(message: string): string {
  const trimmed = message.trim();
  if (!trimmed || trimmed.length > 300 || TECHNICAL_PATTERNS.some((re) => re.test(trimmed))) {
    return "Please check this field and try again.";
  }
  return trimmed;
}

export function normalizeApiError(payload: unknown, status: number): ApiError {
  const data: Partial<ApiErrorPayload> = isRecord(payload) ? payload : {};

  const rawCandidate =
    (typeof data.error?.message === "string" && data.error.message) ||
    (typeof data.message === "string" && data.message) ||
    "";

  const code =
    (typeof data.error?.code === "string" && data.error.code) ||
    (typeof data.code === "string" && data.code) ||
    `HTTP_${status}`;

  const isRouteMissing =
    status === 404 && /route not found|cannot (get|post|put|patch|delete)/i.test(rawCandidate);

  let message: string;
  let finalCode = code;

  if (isRouteMissing) {
    message = FEATURE_UNAVAILABLE_MESSAGE;
    finalCode = "FEATURE_UNAVAILABLE";
  } else if (status === 0) {
    message = rawCandidate || DEFAULT_MESSAGES[0];
  } else if (status >= 500) {
    message = DEFAULT_MESSAGES[status] ?? SERVER_ERROR_MESSAGE;
  } else if (
    !rawCandidate ||
    rawCandidate.length > 300 ||
    TECHNICAL_PATTERNS.some((re) => re.test(rawCandidate))
  ) {
    message = DEFAULT_MESSAGES[status] ?? GENERIC_ERROR_MESSAGE;
  } else {
    message = rawCandidate.trim();
  }

  if (status === 400 && /malformed json/i.test(rawCandidate)) {
    message = DEFAULT_MESSAGES[400];
  }
  if (status === 400 && /validation failed/i.test(rawCandidate)) {
    message = "Please check the highlighted fields and try again.";
  }
  if (status === 409 && /duplicate key/i.test(rawCandidate)) {
    message = "A record with these details already exists.";
  }

  const fieldErrors = (Array.isArray(data.errors) ? data.errors : [])
    .map((item) =>
      typeof item === "string"
        ? { message: safeFieldMessage(item) }
        : item && typeof item.message === "string"
          ? {
              path: typeof item.path === "string" ? item.path : undefined,
              message: safeFieldMessage(item.message),
            }
          : null,
    )
    .filter((item): item is ApiFieldError => item !== null);

  return new ApiError({
    status,
    code: finalCode,
    message,
    fieldErrors,
  });
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (isAxiosError(error)) {
    const status = error.response?.status;
    if (status) return DEFAULT_MESSAGES[status] ?? GENERIC_ERROR_MESSAGE;
    return error.code === "ECONNABORTED" || error.code === "ETIMEDOUT"
      ? "The request took too long. Please try again."
      : DEFAULT_MESSAGES[0];
  }
  // Never leak raw runtime or technical error messages to users.
  return GENERIC_ERROR_MESSAGE;
}

export function getFieldErrors(error: unknown): Record<string, string> {
  if (!(error instanceof ApiError)) return {};
  const result: Record<string, string> = {};
  for (const fieldError of error.fieldErrors) {
    if (fieldError.path) result[fieldError.path] = fieldError.message;
  }
  return result;
}

export function isUnauthorizedError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 401;
}

export function isForbiddenError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 403;
}

export function isNotFoundError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 404;
}

export function isFeatureUnavailableError(error: unknown): boolean {
  return error instanceof ApiError && error.code === "FEATURE_UNAVAILABLE";
}

export function isConflictError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 409;
}
