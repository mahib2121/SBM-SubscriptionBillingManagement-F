"use client";

import Notifications from "@/components/ui/notifications-1";

import { useNotifications } from "../hooks";

/** Bell menu for every dashboard page. Mounted once in the top bar. */
export function DashboardNotifications() {
  const { items, unreadCount, markRead, markAllRead } = useNotifications();
  return (
    <Notifications
      items={items}
      unreadCount={unreadCount}
      onItemClick={(item) => markRead(item.id)}
      onMarkAllRead={markAllRead}
    />
  );
}
