import type { IsoDateString } from "@/types/api";

/**
 * ActivityLog entry. GET /activity is not built yet; fields follow the design document
 * (§5.1: actorUserId, action, entityType, entityId, before, after) and the action names in
 * apiendpoint.md ("merchant.update", "member.invite", ...).
 */
export interface ActivityEntry {
  id: string;
  merchantId?: string;
  actorUserId: string | null;
  actor?: { id: string; name: string | null; email: string } | null;
  /** e.g. "member.updateRole" */
  action: string;
  /** e.g. "Customer" / "customer" */
  entityType: string;
  entityId: string | null;
  before?: unknown;
  after?: unknown;
  createdAt: IsoDateString;
}

export interface ActivityFilters {
  page?: number;
  limit?: number;
  actorUserId?: string;
  entityType?: string;
  action?: string;
  /** YYYY-MM-DD */
  from?: string;
  /** YYYY-MM-DD */
  to?: string;
}
