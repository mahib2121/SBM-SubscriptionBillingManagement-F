import type { Metadata } from "next";

import { MerchantSettings } from "@/features/merchant/components/merchant-settings";

export const metadata: Metadata = { title: "Merchant" };

export default function Page() {
  return <MerchantSettings />;
}
