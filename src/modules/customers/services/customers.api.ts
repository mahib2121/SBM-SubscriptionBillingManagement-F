import { api, merchantHeaders, type ApiRequestOptions } from "@/lib/api/axios";
import ENDPOINTS from "@/lib/api/endpoints";
import {
  unwrap,
  unwrapList,
  type ApiResponse,
  type Paginated,
} from "@/lib/api/response";
import type {
  Customer,
  CustomerListParams,
  CustomerPayload,
} from "@/modules/customers/types/customers.types";
import type { Subscription } from "@/modules/subscriptions/types/subscriptions.types";

function compactParams(params: CustomerListParams): Record<string, string | number> {
  const result: Record<string, string | number> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") result[key] = value;
  }
  return result;
}

export async function listCustomers(
  merchantId: string,
  params: CustomerListParams,
  options: ApiRequestOptions = {},
): Promise<Paginated<Customer>> {
  const response = await api.get<ApiResponse<Customer[]>>(
    ENDPOINTS.CUSTOMERS.LIST,
    {
      headers: merchantHeaders(merchantId),
      params: compactParams(params),
      signal: options.signal,
    },
  );
  return unwrapList(response.data);
}

export async function getCustomer(
  merchantId: string,
  id: string,
  options: ApiRequestOptions = {},
): Promise<Customer> {
  const response = await api.get<ApiResponse<Customer>>(
    ENDPOINTS.CUSTOMERS.DETAIL(id),
    { headers: merchantHeaders(merchantId), signal: options.signal },
  );
  return unwrap(response.data);
}

export async function createCustomer(
  merchantId: string,
  payload: CustomerPayload,
): Promise<Customer> {
  const response = await api.post<ApiResponse<Customer>>(
    ENDPOINTS.CUSTOMERS.CREATE,
    payload,
    { headers: merchantHeaders(merchantId) },
  );
  return unwrap(response.data);
}

export async function updateCustomer(
  merchantId: string,
  id: string,
  payload: CustomerPayload,
): Promise<Customer> {
  const response = await api.patch<ApiResponse<Customer>>(
    ENDPOINTS.CUSTOMERS.UPDATE(id),
    payload,
    { headers: merchantHeaders(merchantId) },
  );
  return unwrap(response.data);
}

export async function getCustomerSubscriptions(
  merchantId: string,
  id: string,
  options: ApiRequestOptions = {},
): Promise<Subscription[]> {
  const response = await api.get<ApiResponse<Subscription[]>>(
    ENDPOINTS.CUSTOMERS.SUBSCRIPTIONS(id),
    { headers: merchantHeaders(merchantId), signal: options.signal },
  );
  return unwrap(response.data);
}
