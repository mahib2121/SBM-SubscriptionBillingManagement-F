import { Suspense } from "react";
import type { Metadata } from "next";
import { TeamPageContent } from "@/modules/team/components/team-page-content";
import { DataTablePageSkeleton } from "@/components/shared/page-skeleton";
import { RequirePermission } from "@/components/shared/permission-gate";

export const metadata: Metadata = { title: "Team" };

export default function TeamPage() {
  return (
    <RequirePermission capability="team.manage">
      <Suspense fallback={<DataTablePageSkeleton />}>
        <TeamPageContent />
      </Suspense>
    </RequirePermission>
  );
}
