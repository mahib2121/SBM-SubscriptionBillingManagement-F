import { api, unwrap } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api";

export interface DashboardAlert {
  id: string;
  category: "urgent" | "upcoming" | "activity" | "team";
  title: string;
  description: string;
  time: string;
  createdAt: string;
  href: string | null;
}

export const notificationsApi = {
  list: () => unwrap(api.get<ApiResponse<DashboardAlert[]>>("/notifications")),
};
