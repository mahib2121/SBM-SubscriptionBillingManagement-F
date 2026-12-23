export interface Customer {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  company?: string | null;
  billingAddress?: string | null;
  vatNumber?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerListParams {
  page?: number;
  limit?: number;
  search?: string;
}

export interface CustomerPayload {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  billingAddress?: string;
  vatNumber?: string;
}
