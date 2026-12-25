"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { authKeys, mk, useMerchantKey, type MerchantKey } from "@/lib/query-keys";
import type { MerchantRole } from "@/types/api";

import { teamApi } from "./api";
import type { InviteMemberInput } from "./schemas";
import type { MemberFilters } from "./types";

export const teamKeys = {
  all: (m: MerchantKey) => mk(m, "team"),
  list: (m: MerchantKey, f: MemberFilters) => mk(m, "team", "list", f),
};

/** GET /members (OWNER, ADMIN). */
export function useMembers(filters: MemberFilters, options?: { enabled?: boolean }) {
  const m = useMerchantKey();
  return useQuery({
    queryKey: teamKeys.list(m, filters),
    queryFn: () => teamApi.list(filters),
    enabled: !!m && (options?.enabled ?? true),
    placeholderData: keepPreviousData,
  });
}

/** POST /members (OWNER). Used in FormDialog, which handles errors. */
export function useInviteMember() {
  const qc = useQueryClient();
  const m = useMerchantKey();
  return useMutation({
    mutationFn: (body: InviteMemberInput) => teamApi.invite(body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: teamKeys.all(m) });
      qc.invalidateQueries({ queryKey: mk(m, "activity") });
    },
  });
}

/** PATCH /members/:id (OWNER). Used in ConfirmDialog, which handles errors. */
export function useUpdateMemberRole() {
  const qc = useQueryClient();
  const m = useMerchantKey();
  return useMutation({
    mutationFn: ({ id, role }: { id: string; role: MerchantRole }) => teamApi.updateRole(id, role),
    onSuccess: (member) => {
      qc.invalidateQueries({ queryKey: teamKeys.all(m) });
      qc.invalidateQueries({ queryKey: mk(m, "activity") });
      // The current user's own role may have changed.
      qc.invalidateQueries({ queryKey: authKeys.me });
      toast.success(`${member.user.name} is now ${member.role === "OWNER" ? "an owner" : "an admin"}`);
    },
  });
}

/** DELETE /members/:id (OWNER). Used in ConfirmDialog, which handles errors. */
export function useRemoveMember() {
  const qc = useQueryClient();
  const m = useMerchantKey();
  return useMutation({
    mutationFn: (id: string) => teamApi.remove(id),
    onSuccess: (member) => {
      qc.invalidateQueries({ queryKey: teamKeys.all(m) });
      qc.invalidateQueries({ queryKey: mk(m, "activity") });
      qc.invalidateQueries({ queryKey: authKeys.me });
      toast.success(`${member.user.name} was removed`);
    },
  });
}
