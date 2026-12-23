export interface ProductPlanSummary {
  id: string;
  name: string;
  amount: string;
  currency: string;
  interval: string;
  intervalCount: number;
  isActive: boolean;
}

export interface Product {
  id: string;
  name: string;
  description?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  plans?: ProductPlanSummary[];
}

export interface ProductListParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
}

export interface ProductPayload {
  name: string;
  description?: string;
}
