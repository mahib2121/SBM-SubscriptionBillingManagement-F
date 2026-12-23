export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  statusCode?: number;
  message?: string;
  data: T;
  meta?: PaginationMeta;
}

export interface ApiErrorPayload {
  success: false;
  statusCode?: number;
  code?: string;
  message?: string;
  error?: {
    code?: string;
    message?: string;
  };
  errors?: Array<string | { path?: string; message: string }>;
}

export interface Paginated<T> {
  items: T[];
  meta: PaginationMeta;
}

export function unwrap<T>(response: ApiResponse<T>): T {
  return response.data;
}

export function unwrapList<T>(response: ApiResponse<T[]>): Paginated<T> {
  const items = Array.isArray(response.data) ? response.data : [];
  const meta = response.meta ?? {
    page: 1,
    limit: items.length || 20,
    total: items.length,
    totalPages: items.length ? 1 : 0,
  };
  return { items, meta };
}
