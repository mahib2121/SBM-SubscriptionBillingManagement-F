import { Construction } from "lucide-react";

import { EmptyState } from "./empty-state";
import { PageHeader } from "./page-header";

/** Placeholder used until a feature page is built. */
export function ComingSoon({ title, description, header = true }: { title: string; description?: string; header?: boolean }) {
  return (
    <div className="grid gap-6">
      {header && <PageHeader title={title} description={description} />}
      <div className="rounded-lg border bg-card">
        <EmptyState icon={Construction} title="Coming soon" description={`The ${title.toLowerCase()} screen is being built.`} />
      </div>
    </div>
  );
}
