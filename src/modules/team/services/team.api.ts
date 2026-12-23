import { api, merchantHeaders, type ApiRequestOptions } from "@/lib/api/axios";
import ENDPOINTS from "@/lib/api/endpoints";
import {
  unwrap,
  unwrapList,
  type ApiResponse,
  type Paginated,
} from "@/lib/api/response";
import type {
  InviteMemberPayload,
  MemberListParams,
  TeamMember,
  UpdateMemberRolePayload,
} from "@/modules/team/types/team.types";

export async function listMembers(
  merchantId: string,
  params: MemberListParams,
  options: ApiRequestOptions = {},
): Promise<Paginated<TeamMember>> {
  const response = await api.get<ApiResponse<TeamMember[]>>(ENDPOINTS.MEMBERS.LIST, {
    headers: merchantHeaders(merchantId),
    params,
    signal: options.signal,
  });
  return unwrapList(response.data);
}

export async function inviteMember(
  merchantId: string,
  payload: InviteMemberPayload,
): Promise<unknown> {
  const response = await api.post<ApiResponse<unknown>>(
    ENDPOINTS.MEMBERS.CREATE,
    payload,
    { headers: merchantHeaders(merchantId) },
  );
  return unwrap(response.data);
}

export async function updateMemberRole(
  merchantId: string,
  memberId: string,
  payload: UpdateMemberRolePayload,
): Promise<TeamMember | null> {
  const response = await api.patch<ApiResponse<TeamMember | null>>(
    ENDPOINTS.MEMBERS.UPDATE(memberId),
    payload,
    { headers: merchantHeaders(merchantId) },
  );
  return unwrap(response.data);
}

export async function removeMember(merchantId: string, memberId: string): Promise<null> {
  const response = await api.delete<ApiResponse<null>>(
    ENDPOINTS.MEMBERS.DELETE(memberId),
    { headers: merchantHeaders(merchantId) },
  );
  return unwrap(response.data);
}
