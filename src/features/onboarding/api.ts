import { api, unwrap } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api";
import type { Merchant } from "@/features/merchant/types";

import type { CreateMerchantInput } from "./schemas";

export const onboardingApi = {
  /** POST /merchants — not yet on backend `dev` (plan 0.4 phase E). */
  createMerchant: (body: CreateMerchantInput) =>
    unwrap(
      api.post<ApiResponse<Merchant>>(
        "/merchants",
        {
          name: body.name,
          defaultCurrency: body.defaultCurrency.toUpperCase(),
          timezone: body.timezone,
          vatRate: body.vatRate,
        },
        // No merchant exists yet, so never send a stale X-Merchant-Id.
        { headers: { "X-Merchant-Id": "" } },
      ),
    ),
};
