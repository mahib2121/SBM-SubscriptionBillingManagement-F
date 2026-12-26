import type { IsoDateString } from "@/types/api";

/** Merchant object (apiendpoint.md → Merchant). */
export interface Merchant {
  id: string;
  name: string;
  slug: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  logoUrl: string | null;
  vatNumber: string | null;
  /** 3 letters, e.g. "BDT" */
  defaultCurrency: string;
  /** IANA timezone, default "Asia/Dhaka" */
  timezone: string;
  /** Percentage with two decimals, e.g. "15.00" */
  vatRate: string;
  invoicePrefix: string;
  /** Read-only */
  nextInvoiceSeq: number;
  invoiceDueDays: number;
  /** Read-only. true turns on the simulation clock. */
  isSandbox: boolean;
  /** Read-only */
  isActive: boolean;
  createdAt: IsoDateString;
  updatedAt: IsoDateString;
}

/** PATCH /merchant body. Send only the fields to change; unknown fields are rejected. */
export interface UpdateMerchantInput {
  name?: string;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  logoUrl?: string | null;
  vatNumber?: string | null;
  defaultCurrency?: string;
  timezone?: string;
  vatRate?: number | string;
  invoicePrefix?: string;
  invoiceDueDays?: number;
}
