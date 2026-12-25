import { AxiosError, AxiosHeaders, type AxiosResponse } from "axios";
import { describe, expect, it, vi } from "vitest";

import { applyFieldErrors, getApiError, getErrorMessage } from "@/lib/errors";

function axiosErr(status: number, data: unknown) {
  const config = { headers: new AxiosHeaders() };
  const response = { status, data, statusText: "", headers: {}, config } as AxiosResponse;
  return new AxiosError("Request failed", "ERR_BAD_RESPONSE", config, null, response);
}

describe("getApiError", () => {
  it("reads the normal error shape", () => {
    const e = getApiError(
      axiosErr(404, { success: false, statusCode: 404, code: "CUSTOMER_NOT_FOUND", message: "Customer not found" }),
    );
    expect(e).toMatchObject({ status: 404, code: "CUSTOMER_NOT_FOUND", message: "Customer not found" });
  });

  it("reads validation errors[]", () => {
    const e = getApiError(
      axiosErr(400, {
        success: false,
        statusCode: 400,
        message: "Validation failed",
        errors: [{ path: "email", message: "Invalid email address" }],
      }),
    );
    expect(e.fieldErrors).toEqual([{ path: "email", message: "Invalid email address" }]);
    expect(e.code).toBeNull();
  });

  it("reads the 429 shape", () => {
    const e = getApiError(
      axiosErr(429, { success: false, error: { code: "RATE_LIMITED", message: "Too many requests" } }),
    );
    expect(e).toMatchObject({ status: 429, code: "RATE_LIMITED", message: "Too many requests" });
  });

  it("handles network errors", () => {
    const e = getApiError(new AxiosError("Network Error", "ERR_NETWORK"));
    expect(e.isNetworkError).toBe(true);
    expect(e.status).toBeNull();
  });

  it("handles plain errors and unknown values", () => {
    expect(getApiError(new Error("boom")).message).toBe("boom");
    expect(getApiError("x").message).toBe("Something went wrong.");
  });
});

describe("getErrorMessage", () => {
  it("maps known codes to friendly text", () => {
    const err = axiosErr(403, { success: false, statusCode: 403, code: "INSUFFICIENT_ROLE", message: "Forbidden" });
    expect(getErrorMessage(err)).toBe("Only the owner can do this.");
  });
  it("falls back to the API message", () => {
    const err = axiosErr(409, { success: false, statusCode: 409, code: "SOMETHING_NEW", message: "Conflict here" });
    expect(getErrorMessage(err)).toBe("Conflict here");
  });
});

describe("applyFieldErrors", () => {
  it("sets errors on form fields", () => {
    const setError = vi.fn();
    const err = axiosErr(400, {
      success: false,
      statusCode: 400,
      message: "Validation failed",
      errors: [{ path: "name", message: "Required" }],
    });
    expect(applyFieldErrors(err, setError)).toBe(true);
    expect(setError).toHaveBeenCalledWith("name", { type: "server", message: "Required" });
  });
  it("maps CUSTOMER_EMAIL_EXISTS to the email field", () => {
    const setError = vi.fn();
    const err = axiosErr(409, { success: false, statusCode: 409, code: "CUSTOMER_EMAIL_EXISTS", message: "Exists" });
    expect(applyFieldErrors(err, setError)).toBe(true);
    expect(setError).toHaveBeenCalledWith("email", expect.objectContaining({ type: "server" }));
  });
  it("returns false when nothing applies", () => {
    const setError = vi.fn();
    expect(applyFieldErrors(new Error("x"), setError)).toBe(false);
    expect(setError).not.toHaveBeenCalled();
  });
});
