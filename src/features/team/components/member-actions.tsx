"use client";

import { useState } from "react";
import { MoreHorizontal, ShieldCheck, ShieldMinus, UserMinus } from "lucide-react";

import { ConfirmDialog, useHasRole } from "@/components/shared";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { useRemoveMember, useUpdateMemberRole } from "../hooks";
import type { Member } from "../types";

/** Row actions for OWNERs: change role, remove. Renders nothing for other roles. */
export function MemberActions({ member, isSelf }: { member: Member; isSelf: boolean }) {
  const canEdit = useHasRole(["OWNER"]);
  const updateRole = useUpdateMemberRole();
  const remove = useRemoveMember();
  const [dialog, setDialog] = useState<"role" | "remove" | null>(null);

  if (!canEdit) return null;

  const nextRole = member.role === "OWNER" ? "ADMIN" : "OWNER";
  const name = member.user.name || member.user.email;

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${name}`}>
            <MoreHorizontal />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => setDialog("role")}>
            {nextRole === "OWNER" ? <ShieldCheck /> : <ShieldMinus />}
            {nextRole === "OWNER" ? "Make owner" : "Make admin"}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onSelect={() => setDialog("remove")}>
            <UserMinus />
            {isSelf ? "Leave business" : "Remove"}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <ConfirmDialog
        open={dialog === "role"}
        onOpenChange={(o) => setDialog(o ? "role" : null)}
        title={nextRole === "OWNER" ? `Make ${name} an owner?` : `Make ${name} an admin?`}
        description={
          nextRole === "OWNER"
            ? "Owners can change settings, invite people and remove members."
            : isSelf
              ? "You will lose access to merchant settings and team management. A business needs at least one owner."
              : "Admins manage billing but cannot change settings or the team. A business needs at least one owner."
        }
        confirmLabel={nextRole === "OWNER" ? "Make owner" : "Make admin"}
        onConfirm={() => updateRole.mutateAsync({ id: member.id, role: nextRole })}
      />
      <ConfirmDialog
        open={dialog === "remove"}
        onOpenChange={(o) => setDialog(o ? "remove" : null)}
        title={isSelf ? "Leave this business?" : `Remove ${name}?`}
        description={
          isSelf
            ? "You will lose access to this business. Its data stays."
            : `${name} will no longer be able to open this business. Their user account stays.`
        }
        destructive
        confirmLabel={isSelf ? "Leave" : "Remove member"}
        onConfirm={() => remove.mutateAsync(member.id)}
      />
    </>
  );
}
