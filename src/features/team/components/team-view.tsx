"use client";

import { Info, ShieldAlert, Users } from "lucide-react";

import {
  DataTable,
  DateText,
  EmptyState,
  FilterBar,
  RoleGate,
  columnHelper,
  useListParams,
  useSetListParams,
} from "@/components/shared";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMe } from "@/features/auth/hooks";
import { initials } from "@/lib/format";
import { MERCHANT_ROLES, type MerchantRole } from "@/types/api";

import { useMembers } from "../hooks";
import type { Member } from "../types";
import { InviteMemberDialog } from "./invite-member-dialog";
import { MemberActions } from "./member-actions";

function SelfBadge({ userId }: { userId: string }) {
  const { data: me } = useMe();
  if (me?.id !== userId) return null;
  return <Badge variant="secondary">You</Badge>;
}

function ActionsCell({ member }: { member: Member }) {
  const { data: me } = useMe();
  return <MemberActions member={member} isSelf={me?.id === member.userId} />;
}

const col = columnHelper<Member>();
const columns = col.columns([
  col.display({
    id: "member",
    header: "Member",
    cell: ({ row }) => {
      const u = row.original.user;
      return (
        <div className="flex min-w-0 items-center gap-3">
          <Avatar className="size-8">
            <AvatarFallback className="text-xs">{initials(u.name || u.email)}</AvatarFallback>
          </Avatar>
          <div className="grid min-w-0">
            <span className="flex items-center gap-2 font-medium">
              <span className="truncate">{u.name || u.email}</span>
              <SelfBadge userId={row.original.userId} />
              {!u.isActive && <Badge variant="neutral">Deactivated</Badge>}
            </span>
            <span className="truncate text-xs text-muted-foreground">{u.email}</span>
          </div>
        </div>
      );
    },
  }),
  col.display({
    id: "role",
    header: "Role",
    cell: ({ row }) =>
      row.original.role === "OWNER" ? <Badge variant="info">Owner</Badge> : <Badge variant="neutral">Admin</Badge>,
  }),
  col.display({
    id: "lastLogin",
    header: "Last login",
    meta: { className: "hidden md:table-cell" },
    cell: ({ row }) => <DateText value={row.original.user.lastLoginAt} withTime fallback="Never" />,
  }),
  col.display({
    id: "joined",
    header: "Joined",
    meta: { className: "hidden sm:table-cell" },
    cell: ({ row }) => <DateText value={row.original.createdAt} />,
  }),
  col.display({
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    meta: { className: "w-12 text-right" },
    cell: ({ row }) => <ActionsCell member={row.original} />,
  }),
]);

const ALL = "__all__";

function RoleFilter({ value }: { value?: string }) {
  const setParams = useSetListParams();
  return (
    <Select value={value ?? ALL} onValueChange={(v) => setParams({ role: v === ALL ? null : v })}>
      <SelectTrigger className="w-full sm:w-36" aria-label="Role">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>All roles</SelectItem>
        <SelectItem value="OWNER">Owners</SelectItem>
        <SelectItem value="ADMIN">Admins</SelectItem>
      </SelectContent>
    </Select>
  );
}

function MembersSection() {
  const params = useListParams(["role"]);
  const role = MERCHANT_ROLES.includes(params.role as MerchantRole) ? (params.role as MerchantRole) : undefined;
  const q = useMembers({ page: params.page, limit: params.limit, search: params.search, role });
  const filtered = !!(params.search || role);

  return (
    <div className="grid gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="grid gap-0.5">
          <h2 className="font-semibold">Team members</h2>
          <p className="text-sm text-muted-foreground">People who can log in to this business.</p>
        </div>
        <RoleGate allow={["OWNER"]}>
          <InviteMemberDialog />
        </RoleGate>
      </div>
      <FilterBar searchPlaceholder="Search by name or email" extraKeys={["role"]}>
        <RoleFilter value={role} />
      </FilterBar>
      <DataTable
        columns={columns}
        data={q.data?.data}
        meta={q.data?.meta}
        isLoading={q.isLoading}
        isFetching={q.isFetching}
        error={q.error}
        onRetry={() => q.refetch()}
        itemLabel="members"
        empty={
          filtered
            ? { icon: Users, title: "No members match", description: "Try a different search or role." }
            : { icon: Users, title: "No team members yet", description: "Invite someone to help run billing." }
        }
      />
      <p className="flex items-start gap-2 text-xs text-muted-foreground">
        <Info className="mt-0.5 size-3.5 shrink-0" />
        Pending invitations are not listed yet. Someone you invite appears here after they accept.
      </p>
    </div>
  );
}

export function TeamView() {
  return (
    <RoleGate
      allow={["OWNER", "ADMIN"]}
      fallback={
        <div className="rounded-lg border bg-card">
          <EmptyState icon={ShieldAlert} title="No access" description="Only owners and admins can see the team." />
        </div>
      }
    >
      <MembersSection />
    </RoleGate>
  );
}
