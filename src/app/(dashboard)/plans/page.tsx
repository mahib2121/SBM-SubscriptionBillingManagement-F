import type { Metadata } from "next";

import { PlanList } from "@/features/plans/components/plan-list";

export const metadata: Metadata = { title: "Plans" };

export default function Page() {
  return <PlanList />;
}
