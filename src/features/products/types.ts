import type { IsoDateString, PageParams } from "@/types/api";
import type { Plan } from "@/features/plans/types";

/** Product object (apiendpoint.md "Products"). */
export interface Product {
  id: string;
  merchantId: string;
  name: string;
  description: string | null;
  /** `false` once archived. */
  isActive: boolean;
  createdAt: IsoDateString;
  updatedAt: IsoDateString;
  deletedAt?: IsoDateString | null;
}

/** GET /products rows carry the number of plans. */
export interface ProductListItem extends Product {
  _count?: { plans: number };
}

/** GET /products/:id adds every plan of the product (archived ones included), newest first. */
export interface ProductDetail extends Product {
  plans: Plan[];
}

/** DELETE /products/:id returns the product plus the plans it archived. */
export interface ArchivedProduct extends Product {
  archivedPlanIds: string[];
}

export const PRODUCT_STATUS_FILTERS = ["active", "archived"] as const;
export type ProductStatusFilter = (typeof PRODUCT_STATUS_FILTERS)[number];

export interface ProductFilters extends PageParams {
  search?: string;
  status?: string;
}

export interface CreateProductInput {
  name: string;
  description?: string | null;
}

export type UpdateProductInput = Partial<CreateProductInput>;
