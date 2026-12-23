import { api, merchantHeaders, type ApiRequestOptions } from "@/lib/api/axios";
import ENDPOINTS from "@/lib/api/endpoints";
import {
  unwrap,
  unwrapList,
  type ApiResponse,
  type Paginated,
} from "@/lib/api/response";
import type {
  Product,
  ProductListParams,
  ProductPayload,
} from "@/modules/products/types/products.types";

function compactParams(params: ProductListParams): Record<string, string | number> {
  const result: Record<string, string | number> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") result[key] = value;
  }
  return result;
}

export async function listProducts(
  merchantId: string,
  params: ProductListParams,
  options: ApiRequestOptions = {},
): Promise<Paginated<Product>> {
  const response = await api.get<ApiResponse<Product[]>>(
    ENDPOINTS.PRODUCTS.LIST,
    {
      headers: merchantHeaders(merchantId),
      params: compactParams(params),
      signal: options.signal,
    },
  );
  return unwrapList(response.data);
}

export async function getProduct(
  merchantId: string,
  id: string,
  options: ApiRequestOptions = {},
): Promise<Product> {
  const response = await api.get<ApiResponse<Product>>(
    ENDPOINTS.PRODUCTS.DETAIL(id),
    { headers: merchantHeaders(merchantId), signal: options.signal },
  );
  return unwrap(response.data);
}

export async function createProduct(
  merchantId: string,
  payload: ProductPayload,
): Promise<Product> {
  const response = await api.post<ApiResponse<Product>>(
    ENDPOINTS.PRODUCTS.CREATE,
    payload,
    { headers: merchantHeaders(merchantId) },
  );
  return unwrap(response.data);
}

export async function updateProduct(
  merchantId: string,
  id: string,
  payload: ProductPayload,
): Promise<Product> {
  const response = await api.patch<ApiResponse<Product>>(
    ENDPOINTS.PRODUCTS.UPDATE(id),
    payload,
    { headers: merchantHeaders(merchantId) },
  );
  return unwrap(response.data);
}

export async function archiveProduct(merchantId: string, id: string): Promise<Product | null> {
  const response = await api.delete<ApiResponse<Product | null>>(
    ENDPOINTS.PRODUCTS.DELETE(id),
    { headers: merchantHeaders(merchantId) },
  );
  return unwrap(response.data);
}
