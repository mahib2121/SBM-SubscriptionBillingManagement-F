import { api, unwrap } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api";

import type { Merchant, UpdateMerchantInput } from "./types";

export const merchantApi = {
  get: () => unwrap(api.get<ApiResponse<Merchant>>("/merchant")),
  update: (body: UpdateMerchantInput) => unwrap(api.patch<ApiResponse<Merchant>>("/merchant", body)),
};
