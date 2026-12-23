"use client";

import { useState } from "react";
import { Info, Plus, UserPlus, UsersRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/input";
import { PageHeader } from "@/components/shared/page-header";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { Pagination } from "@/components/shared/pagination";
import { EmptyState, ErrorState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { useListParams } from "@/hooks/use-list-params";
import { getErrorMessage } from "@/lib/api/api-error";
import { formatDate, formatRelativeDate } from "@/lib/format/dates";
import { ROLE_LABELS } from "@/lib/permissions/capabilities";
import { useAuth } from "@/providers/auth-provider";
import {
  useMembers,
  useRemoveMember,
  useUpdateMemberRole,
} from "@/modules/team/hooks/use-team";
import { MemberInviteSheet } from "@/modules/team/components/member-invite-sheet";
import {
  BACKEND_ROLES,
  type BackendRole,
  type TeamMember,
} from "@/modules/team/types/team.types";

export function TeamPageContent() {
  const list = useListParams();
  const { user } = useAuth();
  const query = useMembers({ page: list.page, limit: list.limit });
  const updateRole = useUpdateMemberRole();
  const removeMember = useRemoveMember();

  const [inviteOpen, setInviteOpen] = useState(false);
  const [roleChange, setRoleChange] = useState<{
    member: TeamMember;
    role: BackendRole;
  } | null>(null);
  const [removing, setRemoving] = useState<TeamMember | null>(null);

  const columns: DataTableColumn<TeamMember>[] = [
    {
      id: "member",
      header: "Member",
      cell: (member) => {
        const isSelf = member.user.id === user?.id;
        return (
          <div className="min-w-[200px]">
            <p className="flex items-center gap-2 font-medium text-zinc-900">
              {member.user.name}
              {isSelf ? (
                <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600">
                  You
                </span>
              ) : null}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">{member.user.email}</p>
          </div>
        );
      },
    },
    {
      id: "role",
      header: "Role",
      cell: (member) => {
        const isSelf = member.user.id === user?.id;
        const roleValue = (BACKEND_ROLES as readonly string[]).includes(member.role)
          ? member.role
          : "";
        if (isSelf) {
          return <StatusBadge status={member.role} />;
        }
        return (
          <div className="w-[136px]">
            <NativeSelect
              aria-label={`Role for ${member.user.name}`}
              value={roleValue}
              disabled={updateRole.isPending}
              onChange={(event) => {
                const nextRole = event.target.value as BackendRole;
                if (nextRole && nextRole !== member.role) {
                  setRoleChange({ member, role: nextRole });
                }
              }}
              className="h-8 text-xs"
            >
              {!roleValue ? (
                <option value="" disabled>
                  {ROLE_LABELS[member.role] ?? member.role}
                </option>
              ) : null}
              {BACKEND_ROLES.map((role) => (
                <option key={role} value={role}>
                  {ROLE_LABELS[role]}
                </option>
              ))}
            </NativeSelect>
          </div>
        );
      },
    },
    {
      id: "last-active",
      header: "Last sign-in",
      cell: (member) => (
        <span className="whitespace-nowrap text-muted-foreground" title={formatDate(member.user.lastLoginAt)}>
          {member.user.lastLoginAt ? formatRelativeDate(member.user.lastLoginAt) : "Never"}
        </span>
      ),
    },
    {
      id: "joined",
      header: "Joined",
      cell: (member) => (
        <span className="whitespace-nowrap text-muted-foreground">
          {formatDate(member.createdAt)}
        </span>
      ),
    },
    {
      id: "actions",
      header: <span className="sr-only">Actions</span>,
      headClassName: "text-right",
      className: "text-right",
      cell: (member) => {
        const isSelf = member.user.id === user?.id;
        return isSelf ? (
          <span className="text-xs text-muted-foreground">Current account</span>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            className="text-red-600 hover:bg-red-50 hover:text-red-700"
            onClick={() => setRemoving(member)}
          >
            Remove
          </Button>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Team"
        description="People who can access this merchant workspace and their roles."
        actions={
          <Button onClick={() => setInviteOpen(true)}>
            <Plus />
            Invite member
          </Button>
        }
      />

      <div className="flex items-start gap-3 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900">
        <Info className="mt-0.5 size-4 shrink-0" />
        <p className="leading-relaxed">
          This workspace assigns the <span className="font-medium">Owner</span> and{" "}
          <span className="font-medium">Admin</span> roles, which are the roles the billing
          API currently supports. Finance and Viewer permissions exist in the interface
          permission model but cannot be assigned until the backend adds them.
        </p>
      </div>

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
              getRowKey={(member) => member.id}
              loading={query.isPending}
              emptyState={
                <div className="rounded-xl border bg-card">
                  <EmptyState
                    icon={<UsersRound />}
                    title="No team members yet"
                    description="Invite a teammate to help manage products, subscriptions and billing."
                    action={
                      <Button size="sm" onClick={() => setInviteOpen(true)}>
                        <UserPlus />
                        Invite member
                      </Button>
                    }
                  />
                </div>
              }
            />
            {query.data && query.data.meta.totalPages > 1 ? (
              <Pagination meta={query.data.meta} onPageChange={list.setPage} />
            ) : null}
          </>
        )}
      </div>

      <MemberInviteSheet open={inviteOpen} onOpenChange={setInviteOpen} />

      <ConfirmDialog
        open={Boolean(roleChange)}
        onOpenChange={(open) => !open && setRoleChange(null)}
        title={
          roleChange
            ? `Change ${roleChange.member.user.name}'s role to ${ROLE_LABELS[roleChange.role]}?`
            : "Change role?"
        }
        description={
          roleChange?.role === "OWNER"
            ? "Owners have full access, including team management, merchant settings and payment gateways. This change takes effect immediately."
            : "Admins can manage products, plans, customers, subscriptions and invoices. Team, settings and gateway management stay restricted to owners."
        }
        confirmLabel="Change role"
        loading={updateRole.isPending}
        onConfirm={() => {
          if (!roleChange) return;
          updateRole.mutate(
            {
              memberId: roleChange.member.id,
              payload: { role: roleChange.role },
            },
            { onSuccess: () => setRoleChange(null) },
          );
        }}
      />

      <ConfirmDialog
        open={Boolean(removing)}
        onOpenChange={(open) => !open && setRemoving(null)}
        title={removing ? `Remove ${removing.user.name}?` : "Remove member?"}
        description={
          removing
            ? `${removing.user.name} will immediately lose access to this merchant workspace. Their user account and any other merchant memberships are not affected.`
            : ""
        }
        confirmLabel="Remove member"
        destructive
        loading={removeMember.isPending}
        onConfirm={() => {
          if (!removing) return;
          removeMember.mutate(removing.id, {
            onSuccess: () => setRemoving(null),
          });
        }}
      />
    </div>
  );
}
