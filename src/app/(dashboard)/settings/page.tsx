import type { Metadata } from "next";
import { SettingsPageContent } from "@/modules/settings/components/settings-page-content";
import { RequirePermission } from "@/components/shared/permission-gate";

export const metadata: Metadata = { title: "Merchant settings" };

export default function SettingsPage() {
  return (
    <RequirePermission capability="settings.manage">
      <SettingsPageContent />
    </RequirePermission>
  );
}
