"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/api/api-error";
import { useRequiredMerchantId } from "@/providers/merchant-provider";
import {
  inviteMember,
  listMembers,
  removeMember,
  updateMemberRole,
} from "@/modules/team/services/team.api";
import type {
  InviteMemberPayload,
  MemberListParams,
  UpdateMemberRolePayload,
} from "@/modules/team/types/team.types";

export const memberKeys = {
  all: (merchantId: string) => ["merchants", merchantId, "members"] as const,
  list: (merchantId: string, params: MemberListParams) =>
    [...memberKeys.all(merchantId), "list", params] as const,
};

async function refreshTeam(
  queryClient: ReturnType<typeof useQueryClient>,
  merchantId: string,
) {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: memberKeys.all(merchantId) }),
    queryClient.invalidateQueries({
      queryKey: ["merchants", merchantId, "activity"],
    }),
  ]);
}

export function useMembers(params: MemberListParams) {
  const merchantId = useRequiredMerchantId();
  return useQuery({
    queryKey: memberKeys.list(merchantId, params),
    queryFn: ({ signal }) => listMembers(merchantId, params, { signal }),
  });
}

export function useInviteMember() {
  const merchantId = useRequiredMerchantId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: InviteMemberPayload) => inviteMember(merchantId, payload),
    onSuccess: async (_data, variables) => {
      await refreshTeam(queryClient, merchantId);
      toast.success(`Invitation sent to ${variables.email}`);
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useUpdateMemberRole() {
  const merchantId = useRequiredMerchantId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      memberId,
      payload,
    }: {
      memberId: string;
      payload: UpdateMemberRolePayload;
    }) => updateMemberRole(merchantId, memberId, payload),
    onSuccess: async () => {
      await refreshTeam(queryClient, merchantId);
      toast.success("Member role updated");
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useRemoveMember() {
  const merchantId = useRequiredMerchantId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (memberId: string) => removeMember(merchantId, memberId),
    onSuccess: async () => {
      await refreshTeam(queryClient, merchantId);
      toast.success("Member removed from the team");
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}
