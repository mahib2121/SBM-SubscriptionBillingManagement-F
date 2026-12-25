import axios from "axios";

import { INVITATION_STATUSES, MERCHANT_ROLES, type InvitationStatus, type MerchantRole } from "@/types/api";

import type { AcceptInvitationResult, PublicInvitation } from "./types";

/**
 * Axios instance for the invitation page. Not `@/lib/api-client`: no `X-Merchant-Id` and no
 * refresh → /login redirect (a 401 here just means "not logged in"). `withCredentials` sends the
 * login cookie for the accept call.
 */
export const invitationHttp = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "/api/v1",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown): string | null => (typeof v === "string" && v !== "" ? v : null);

function unwrapBody(body: unknown): unknown {
  if (isObj(body) && "data" in body && ("success" in body || "statusCode" in body)) return body.data;
  return body;
}

function role(v: unknown): MerchantRole {
  const s = typeof v === "string" ? v.toUpperCase() : "";
  return (MERCHANT_ROLES as readonly string[]).includes(s) ? (s as MerchantRole) : "ADMIN";
}

function status(v: unknown): InvitationStatus {
  const s = typeof v === "string" ? v.toUpperCase() : "";
  return (INVITATION_STATUSES as readonly string[]).includes(s) ? (s as InvitationStatus) : "PENDING";
}

/** Accepts a nested `merchant` / `invitedBy` object or flat `merchantName` / `inviterName` fields. */
export function normalizeInvitation(body: unknown): PublicInvitation {
  const raw = unwrapBody(body);
  const inv: Obj = isObj(raw) ? (isObj(raw.invitation) ? { ...raw, ...raw.invitation } : raw) : {};
  const m: Obj = isObj(inv.merchant) ? inv.merchant : {};
  const by: Obj = isObj(inv.invitedBy) ? inv.invitedBy : isObj(inv.inviter) ? inv.inviter : {};
  const expiresAt = str(inv.expiresAt);
  let st = status(inv.status);
  // A PENDING invitation past its expiry is expired even if the backend hasn't flipped it yet.
  if (st === "PENDING" && expiresAt && new Date(expiresAt).getTime() < Date.now()) st = "EXPIRED";
  return {
    email: str(inv.email),
    role: role(inv.role),
    status: st,
    expiresAt,
    merchant: { id: str(m.id) ?? str(inv.merchantId), name: str(m.name) ?? str(inv.merchantName) ?? "a business" },
    inviter: { name: str(by.name) ?? str(inv.inviterName), email: str(by.email) ?? str(inv.inviterEmail) },
  };
}

function normalizeAccept(body: unknown): AcceptInvitationResult {
  const raw = unwrapBody(body);
  if (!isObj(raw)) return { merchantId: null, role: null };
  const src: Obj = isObj(raw.membership) ? raw.membership : raw;
  const merchant: Obj = isObj(src.merchant) ? src.merchant : {};
  return {
    merchantId: str(src.merchantId) ?? str(merchant.id),
    role: str(src.role) ? role(src.role) : null,
  };
}

export const invitationApi = {
  /** GET /invitations/:token (public). */
  get: async (token: string) =>
    normalizeInvitation((await invitationHttp.get<unknown>(`/invitations/${encodeURIComponent(token)}`)).data),
  /** POST /invitations/accept { token } (login required, no merchant header). */
  accept: async (token: string) =>
    normalizeAccept((await invitationHttp.post<unknown>("/invitations/accept", { token })).data),
};
