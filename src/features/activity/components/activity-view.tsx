"use client";

import { Eye, History, PlugZap, ShieldAlert } from "lucide-react";

import {
  DataTable,
  DateText,
  EmptyState,
  FilterBar,
  PageHeader,
  RoleGate,
  TableLink,
  columnHelper,
  useListParams,
  useSetListParams,
} from "@/components/shared";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { isEndpointUnavailable } from "@/features/simulation/api";
import { useMembers } from "@/features/team/hooks";
import { humanizeEnum } from "@/lib/format";

import { useActivity } from "../hooks";
import type { ActivityEntry } from "../types";

/** Entity types written to the log (Prisma model names). Compared case-insensitively. */
const ENTITY_TYPES = ["Merchant", "Member", "Invitation", "Product", "Plan", "Customer", "Subscription", "Invoice", "Payment"];

const ENTITY_ROUTES: Record<string, string> = {
  product: "/products",
  plan: "/plans",
  customer: "/customers",
  subscription: "/subscriptions",
  invoice: "/invoices",
};

function entityHref(type: string, id: string | null): string | null {
  if (!id) return null;
  const base = ENTITY_ROUTES[type.toLowerCase()];
  if (base) return `${base}/${id}`;
  if (type.toLowerCase() === "merchant") return "/settings/merchant";
  if (type.toLowerCase() === "member" || type.toLowerCase() === "invitation") return "/settings/team";
  return null;
}

/** "member.updateRole" → "Member · update role" */
function actionLabel(action: string): string {
  const [entity, ...rest] = action.split(".");
  const verb = rest.join(" ").replace(/([a-z])([A-Z])/g, "$1 $2");
  return verb ? `${humanizeEnum(entity)} · ${verb.toLowerCase()}` : humanizeEnum(action);
}

function JsonBlock({ label, value }: { label: string; value: unknown }) {
  return (
    <div className="grid min-w-0 gap-1.5">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <pre className="max-h-72 overflow-auto rounded-md border bg-muted/40 p-3 font-mono text-xs whitespace-pre-wrap break-all">
        {value === undefined || value === null ? "–" : JSON.stringify(value, null, 2)}
      </pre>
    </div>
  );
}

function ChangesDialog({ entry }: { entry: ActivityEntry }) {
  if (entry.before == null && entry.after == null) return <span className="text-muted-foreground">–</span>;
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm">
          <Eye />
          View
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{actionLabel(entry.action)}</DialogTitle>
          <DialogDescription>
            <DateText value={entry.createdAt} withTime /> by {entry.actor?.name || entry.actor?.email || "System"}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 sm:grid-cols-2">
          <JsonBlock label="Before" value={entry.before} />
          <JsonBlock label="After" value={entry.after} />
        </div>
      </DialogContent>
    </Dialog>
  );
}

const col = columnHelper<ActivityEntry>();
const columns = col.columns([
  col.display({ id: "when", header: "When", cell: ({ row }) => <DateText value={row.original.createdAt} withTime /> }),
  col.display({
    id: "actor",
    header: "Actor",
    cell: ({ row }) => {
      const a = row.original.actor;
      if (!a && !row.original.actorUserId) return <span className="text-muted-foreground">System</span>;
      return (
        <div className="grid min-w-0">
          <span className="truncate font-medium">{a?.name || a?.email || row.original.actorUserId}</span>
          {a?.name && <span className="truncate text-xs text-muted-foreground">{a.email}</span>}
        </div>
      );
    },
  }),
  col.display({
    id: "action",
    header: "Action",
    cell: ({ row }) => (
      <div className="grid">
        <span>{actionLabel(row.original.action)}</span>
        <span className="font-mono text-xs text-muted-foreground">{row.original.action}</span>
      </div>
    ),
  }),
  col.display({
    id: "entity",
    header: "Record",
    meta: { className: "hidden md:table-cell" },
    cell: ({ row }) => {
      const { entityType, entityId } = row.original;
      const href = entityHref(entityType, entityId);
      const label = humanizeEnum(entityType);
      return href ? <TableLink href={href}>{label}</TableLink> : <span>{label}</span>;
    },
  }),
  col.display({
    id: "changes",
    header: () => <span className="sr-only">Changes</span>,
    meta: { className: "text-right" },
    cell: ({ row }) => <ChangesDialog entry={row.original} />,
  }),
]);

const ALL = "__all__";

function ActorFilter({ value }: { value?: string }) {
  const setParams = useSetListParams();
  const members = useMembers({ limit: 100 });
  return (
    <Select value={value ?? ALL} onValueChange={(v) => setParams({ actorUserId: v === ALL ? null : v })}>
      <SelectTrigger className="w-full sm:w-48" aria-label="Actor">
        <SelectValue placeholder="All people" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>All people</SelectItem>
        {(members.data?.data ?? []).map((m) => (
          <SelectItem key={m.userId} value={m.userId}>
            {m.user.name || m.user.email}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function EntityFilter({ value }: { value?: string }) {
  const setParams = useSetListParams();
  return (
    <Select value={value ?? ALL} onValueChange={(v) => setParams({ entityType: v === ALL ? null : v })}>
      <SelectTrigger className="w-full sm:w-44" aria-label="Record type">
        <SelectValue placeholder="All records" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>All records</SelectItem>
        {ENTITY_TYPES.map((t) => (
          <SelectItem key={t} value={t}>
            {t}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function ActivityLog() {
  const params = useListParams(["actorUserId", "entityType"]);
  const q = useActivity({
    page: params.page,
    limit: params.limit,
    action: params.search,
    actorUserId: params.actorUserId,
    entityType: params.entityType,
    from: params.from,
    to: params.to,
  });
  const filtered = !!(params.search || params.actorUserId || params.entityType || params.from || params.to);

  if (q.error && isEndpointUnavailable(q.error)) {
    return (
      <div className="rounded-lg border bg-card">
        <EmptyState
          icon={PlugZap}
          title="Not available on the backend yet"
          description="The activity log endpoint has not been released. Changes are still being recorded and will show here once it is."
        />
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      <FilterBar searchPlaceholder="Action, e.g. member.invite" dateRange extraKeys={["actorUserId", "entityType"]}>
        <ActorFilter value={params.actorUserId} />
        <EntityFilter value={params.entityType} />
      </FilterBar>
      <DataTable
        columns={columns}
        data={q.data?.data}
        meta={q.data?.meta}
        isLoading={q.isLoading}
        isFetching={q.isFetching}
        error={q.error}
        onRetry={() => q.refetch()}
        itemLabel="entries"
        empty={
          filtered
            ? { icon: History, title: "No activity matches", description: "Try different filters or dates." }
            : { icon: History, title: "No activity yet", description: "Changes to settings, the team and billing records appear here." }
        }
      />
    </div>
  );
}

export function ActivityView() {
  return (
    <div className="grid gap-6">
      <PageHeader title="Activity" description="Who changed what, and when." />
      <RoleGate
        allow={["OWNER", "ADMIN"]}
        fallback={
          <div className="rounded-lg border bg-card">
            <EmptyState icon={ShieldAlert} title="No access" description="Only owners and admins can see activity." />
          </div>
        }
      >
        <ActivityLog />
      </RoleGate>
    </div>
  );
}
