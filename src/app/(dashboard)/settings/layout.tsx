import { PageHeader } from "@/components/shared/page-header";
import { SettingsTabs } from "@/components/layout/settings-tabs";

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid gap-6">
      <PageHeader title="Settings" description="Manage your business, team and sandbox." />
      <SettingsTabs />
      <div>{children}</div>
    </div>
  );
}
