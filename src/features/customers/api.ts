import { api, cleanParams, unwrap, unwrapList } from "@/lib/api-client";
import type { ApiResponse, PageParams } from "@/types/api";

import type { Customer, CustomerFilters, CustomerInput, CustomerInvoice, CustomerSubscription } from "./types";

export const customerApi = {
  list: (f: CustomerFilters) =>
    unwrapList(api.get<ApiResponse<Customer[]>>("/customers", { params: cleanParams(f) })),
  get: (id: string) => unwrap(api.get<ApiResponse<Customer>>(`/customers/${id}`)),
  create: (body: CustomerInput) => unwrap(api.post<ApiResponse<Customer>>("/customers", body)),
  update: (id: string, body: Partial<CustomerInput>) =>
    unwrap(api.patch<ApiResponse<Customer>>(`/customers/${id}`, body)),
  /** Not paginated. */
  subscriptions: (id: string) =>
    unwrap(api.get<ApiResponse<CustomerSubscription[]>>(`/customers/${id}/subscriptions`)),
  invoices: (customerId: string, p: PageParams) =>
    unwrapList(
      api.get<ApiResponse<CustomerInvoice[]>>("/invoices", { params: cleanParams({ ...p, customerId }) }),
    ),
};
