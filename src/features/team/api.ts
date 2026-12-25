import { api, cleanParams, unwrap, unwrapList } from "@/lib/api-client";
import type { ApiResponse, MerchantRole } from "@/types/api";

import type { InviteMemberInput } from "./schemas";
import type { Invitation, Member, MemberFilters } from "./types";

export const teamApi = {
  list: (f: MemberFilters) => unwrapList(api.get<ApiResponse<Member[]>>("/members", { params: cleanParams(f) })),
  invite: (body: InviteMemberInput) => unwrap(api.post<ApiResponse<Invitation>>("/members", body)),
  updateRole: (id: string, role: MerchantRole) =>
    unwrap(api.patch<ApiResponse<Member>>(`/members/${id}`, { role })),
  remove: (id: string) => unwrap(api.delete<ApiResponse<Member>>(`/members/${id}`)),
};
