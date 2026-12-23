export interface ActivityActor {
  id: string;
  name: string;
  email: string;
}

export interface ActivityLogEntry {
  id: string;
  actorUserId?: string | null;
  actor?: ActivityActor | null;
  action: string;
  entityType: string;
  entityId: string;
  before?: Record<string, unknown> | null;
  after?: Record<string, unknown> | null;
  createdAt: string;
}

export interface ActivityListParams {
  page?: number;
  limit?: number;
}
