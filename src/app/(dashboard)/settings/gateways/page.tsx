import type { Metadata } from "next";
import { GatewaySettingsContent } from "@/modules/gateways/components/gateway-settings-content";
import { RequirePermission } from "@/components/shared/permission-gate";

export const metadata: Metadata = { title: "Payment gateways" };

export default function GatewaySettingsPage() {
  return (
    <RequirePermission capability="gateways.manage">
      <GatewaySettingsContent />
    </RequirePermission>
  );
}
