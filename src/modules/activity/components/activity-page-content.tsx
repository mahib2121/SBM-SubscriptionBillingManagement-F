"use client";

import { useState } from "react";
import { Activity, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PageHeader } from "@/components/shared/page-header";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { Pagination } from "@/components/shared/pagination";
import { EmptyState, ErrorState } from "@/components/shared/empty-state";
import { useListParams } from "@/hooks/use-list-params";
import { getErrorMessage } from "@/lib/api/api-error";
import { formatDateTime, formatRelativeDate } from "@/lib/format/dates";
import { useActivity } from "@/modules/activity/hooks/use-activity";
import type { ActivityLogEntry } from "@/modules/activity/types/activity.types";

function formatAction(action: string): string {
  const words = action.replace(/[._-]+/g, " ").trim();
  if (!words) return action;
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function formatEntityType(entityType: string): string {
  return entityType
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/^\w/, (letter) => letter.toUpperCase());
}

const SENSITIVE_KEY =
  /(password|secret|token|api[-_]?key|private[-_]?key|authorization|credential)/i;

function redactSnapshot(value: unknown, depth = 0): unknown {
  if (depth > 6) return "[truncated]";
  if (Array.isArray(value)) {
    return value.map((item) => redactSnapshot(item, depth + 1));
  }
  if (value && typeof value === "object") {
    const result: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
      result[key] = SENSITIVE_KEY.test(key)
        ? "[redacted]"
        : redactSnapshot(item, depth + 1);
    }
    return result;
  }
  return value;
}

function JsonBlock({ label, value }: { label: string; value: Record<string, unknown> }) {
  return (
    <div>
      <p className="mb-1.5 text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
        {label}
      </p>
      <pre className="max-h-64 overflow-auto rounded-lg border bg-zinc-50 p-3 font-mono text-xs leading-relaxed text-zinc-700 scrollbar-thin">
        {JSON.stringify(redactSnapshot(value), null, 2)}
      </pre>
    </div>
  );
}

export function ActivityPageContent() {
  const list = useListParams();
  const query = useActivity({ page: list.page, limit: list.limit });
  const [selected, setSelected] = useState<ActivityLogEntry | null>(null);

  const columns: DataTableColumn<ActivityLogEntry>[] = [
    {
      id: "action",
      header: "Event",
      cell: (entry) => (
        <div className="min-w-[200px]">
          <p className="font-medium text-zinc-900">{formatAction(entry.action)}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {formatEntityType(entry.entityType)}
            {entry.entityId ? ` · ${entry.entityId}` : ""}
          </p>
        </div>
      ),
    },
    {
      id: "actor",
      header: "Actor",
      cell: (entry) => (
        <div className="min-w-[150px]">
          <p className="text-sm text-zinc-900">
            {entry.actor?.name ?? "System"}
          </p>
          {entry.actor?.email ? (
            <p className="mt-0.5 text-xs text-muted-foreground">{entry.actor.email}</p>
          ) : (
            <p className="mt-0.5 text-xs text-muted-foreground">
              Automated or background event
            </p>
          )}
        </div>
      ),
    },
    {
      id: "when",
      header: "When",
      cell: (entry) => (
        <div className="whitespace-nowrap">
          <p className="text-zinc-900">{formatDateTime(entry.createdAt)}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {formatRelativeDate(entry.createdAt)}
          </p>
        </div>
      ),
    },
    {
      id: "details",
      header: <span className="sr-only">Details</span>,
      headClassName: "text-right",
      className: "text-right",
      cell: (entry) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={(event) => {
            event.stopPropagation();
            setSelected(entry);
          }}
        >
          <Eye />
          View
        </Button>
      ),
    },
  ];

  const hasSnapshot = Boolean(selected?.before || selected?.after);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Activity"
        description="An append-only audit trail of meaningful changes made in this workspace."
      />

      <div className="space-y-4">
        {query.isError ? (
          <div className="rounded-xl border bg-card">
            <ErrorState message={getErrorMessage(query.error)} onRetry={() => void query.refetch()} />
          </div>
        ) : (
          <>
            <DataTable
              columns={columns}
              data={query.data?.items ?? []}
              getRowKey={(entry) => entry.id}
              loading={query.isPending}
              onRowClick={(entry) => setSelected(entry)}
              emptyState={
                <div className="rounded-xl border bg-card">
                  <EmptyState
                    icon={<Activity />}
                    title="No activity recorded yet"
                    description="Changes to plans, subscriptions, invoices, payments and settings will be logged here."
                  />
                </div>
              }
            />
            {query.data ? <Pagination meta={query.data.meta} onPageChange={list.setPage} /> : null}
          </>
        )}
      </div>

      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-2xl">
          {selected ? (
            <>
              <DialogHeader>
                <DialogTitle>{formatAction(selected.action)}</DialogTitle>
                <DialogDescription>
                  {formatEntityType(selected.entityType)}
                  {selected.entityId ? ` · ${selected.entityId}` : ""}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid gap-3 rounded-lg border bg-card p-4 text-sm sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-muted-foreground">Performed by</p>
                    <p className="mt-0.5 font-medium text-zinc-900">
                      {selected.actor?.name ?? "System / background job"}
                    </p>
                    {selected.actor?.email ? (
                      <p className="text-xs text-muted-foreground">{selected.actor.email}</p>
                    ) : null}
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">When</p>
                    <p className="mt-0.5 font-medium text-zinc-900">
                      {formatDateTime(selected.createdAt)}
                    </p>
                  </div>
                </div>

                {hasSnapshot ? (
                  <div className="space-y-4">
                    {selected.before ? (
                      <JsonBlock label="Before" value={selected.before} />
                    ) : null}
                    {selected.after ? (
                      <JsonBlock label="After" value={selected.after} />
                    ) : null}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No before/after snapshot was recorded for this event.
                  </p>
                )}
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
