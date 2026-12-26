import type { Metadata } from "next";

import { SimulationPanel } from "@/features/simulation/components/simulation-panel";

export const metadata: Metadata = { title: "Simulation" };

export default function Page() {
  return <SimulationPanel />;
}
