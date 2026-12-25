import { normalizePayInvoice } from "./normalize";
import type { PayLookup } from "./types";

/**
 * Server-side `GET /pay/:token` for the pay page. The `/api/v1` rewrite only applies to browser
 * requests, so call Express directly. No cookies, no merchant header.
 */
export async function fetchPayInvoice(token: string): Promise<PayLookup> {
  const origin = process.env.API_ORIGIN ?? "http://localhost:5000";
  let res: Response;
  try {
    res = await fetch(`${origin}/api/v1/pay/${encodeURIComponent(token)}`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
  } catch {
    return { kind: "error", status: null };
  }

  // 404 PAY_LINK_NOT_FOUND, or a malformed token (400): reveal nothing either way.
  if (res.status === 404 || res.status === 400) return { kind: "not_found" };
  if (!res.ok) return { kind: "error", status: res.status };

  let body: unknown;
  try {
    body = await res.json();
  } catch {
    return { kind: "error", status: res.status };
  }
  const invoice = normalizePayInvoice(body);
  return invoice ? { kind: "ok", invoice } : { kind: "error", status: res.status };
}
