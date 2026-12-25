"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { mk, useMerchantKey, type MerchantKey } from "@/lib/query-keys";
import type { PageParams } from "@/types/api";

import { customerApi } from "./api";
import type { CustomerFilters, CustomerInput } from "./types";

export const customerKeys = {
  all: (m: MerchantKey) => mk(m, "customers"),
  list: (m: MerchantKey, f: CustomerFilters) => mk(m, "customers", "list", f),
  detail: (m: MerchantKey, id: string) => mk(m, "customers", "detail", id),
  /** Under the subscriptions prefix so subscription mutations refresh it. */
  subscriptions: (m: MerchantKey, id: string) => mk(m, "subscriptions", "by-customer", id),
  /** Under the invoices prefix so invoice mutations refresh it. */
  invoices: (m: MerchantKey, id: string, p: PageParams) => mk(m, "invoices", "by-customer", id, p),
};

/** Roles allowed to create / edit customers (API: OWNER, ADMIN). */
export const CUSTOMER_WRITE_ROLES = ["OWNER", "ADMIN"] as const;

export function useCustomers(filters: CustomerFilters, options: { enabled?: boolean } = {}) {
  const m = useMerchantKey();
  return useQuery({
    queryKey: customerKeys.list(m, filters),
    queryFn: () => customerApi.list(filters),
    placeholderData: keepPreviousData,
    enabled: options.enabled ?? true,
  });
}

export function useCustomer(id: string | undefined) {
  const m = useMerchantKey();
  return useQuery({
    queryKey: customerKeys.detail(m, id ?? ""),
    queryFn: () => customerApi.get(id as string),
    enabled: !!id,
  });
}

export function useCustomerSubscriptions(id: string) {
  const m = useMerchantKey();
  return useQuery({
    queryKey: customerKeys.subscriptions(m, id),
    queryFn: () => customerApi.subscriptions(id),
  });
}

export function useCustomerInvoices(id: string, p: PageParams) {
  const m = useMerchantKey();
  return useQuery({
    queryKey: customerKeys.invoices(m, id, p),
    queryFn: () => customerApi.invoices(id, p),
    placeholderData: keepPreviousData,
  });
}

/** Used inside FormDialog, which toasts success/errors itself. */
export function useCreateCustomer() {
  const qc = useQueryClient();
  const m = useMerchantKey();
  return useMutation({
    mutationFn: (body: CustomerInput) => customerApi.create(body),
    onSuccess: (customer) => {
      qc.setQueryData(customerKeys.detail(m, customer.id), customer);
      qc.invalidateQueries({ queryKey: customerKeys.all(m) });
    },
  });
}

/** Used inside FormDialog, which toasts success/errors itself. */
export function useUpdateCustomer(id: string) {
  const qc = useQueryClient();
  const m = useMerchantKey();
  return useMutation({
    mutationFn: (body: Partial<CustomerInput>) => customerApi.update(id, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: customerKeys.all(m) });
      // Subscription lists embed the customer's name and email.
      qc.invalidateQueries({ queryKey: mk(m, "subscriptions") });
    },
  });
}
