export interface Merchant {
  id: string;
  name: string;
  slug: string;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  logoUrl?: string | null;
  vatNumber?: string | null;
  defaultCurrency: string;
  timezone: string;
  vatRate: string;
  invoicePrefix: string;
  nextInvoiceSeq?: number;
  invoiceDueDays: number;
  isSandbox: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MerchantUpdatePayload {
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  logoUrl?: string;
  vatNumber?: string;
  defaultCurrency: string;
  timezone: string;
  vatRate: number;
  invoicePrefix: string;
  invoiceDueDays: number;
}
