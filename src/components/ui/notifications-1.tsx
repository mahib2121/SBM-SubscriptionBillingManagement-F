"use client";

import * as React from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  time: string;
  href?: string | null;
  unread?: boolean;
}

export interface NotificationsProps {
  items?: NotificationItem[];
  /** Number shown on the bell badge. Defaults to items.length. */
  unreadCount?: number;
  onItemClick?: (item: NotificationItem) => void;
  onMarkAllRead?: () => void;
}

export default function Notifications({
  items = [],
  unreadCount,
  onItemClick,
  onMarkAllRead,
}: NotificationsProps) {
  const [open, setOpen] = React.useState(false);
  const count = unreadCount ?? items.length;

  const body = (item: NotificationItem) => (
    <>
      <div className="mb-1 flex items-center justify-between gap-2">
        <span className="flex items-center gap-2 text-sm font-medium">
          {item.unread && <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-primary" />}
          {item.title}
        </span>
        <span className="shrink-0 text-xs text-muted-foreground">{item.time}</span>
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground">{item.description}</p>
    </>
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={count > 0 ? `Notifications, ${count} unread` : "Notifications"}
          className="relative inline-flex items-center justify-center rounded-full p-2 hover:bg-muted"
        >
          <Bell className="h-5 w-5" />
          {count > 0 && (
            <Badge variant="default" className="absolute -top-1 -right-1 px-1.5 py-0 text-xs">
              {count > 9 ? "9+" : count}
            </Badge>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="end" side="bottom">
        <div className="flex items-center justify-between border-b px-4 py-2.5">
          <span className="text-sm font-semibold">Notifications</span>
          {onMarkAllRead && count > 0 && (
            <button
              type="button"
              onClick={onMarkAllRead}
              className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              Mark all read
            </button>
          )}
        </div>
        <Card className="max-h-80 overflow-y-auto rounded-none border-none shadow-none">
          {items.length === 0 ? (
            <div className="p-4 text-center text-sm text-muted-foreground">No notifications</div>
          ) : (
            <ul className="divide-y divide-border">
              {items.map((item) => {
                const cls = cn("block p-4 transition hover:bg-muted/50", item.unread && "bg-muted/30");
                return (
                  <li key={item.id}>
                    {item.href ? (
                      <Link
                        href={item.href}
                        className={cls}
                        onClick={() => {
                          onItemClick?.(item);
                          setOpen(false);
                        }}
                      >
                        {body(item)}
                      </Link>
                    ) : (
                      <button type="button" className={cn(cls, "w-full text-left")} onClick={() => onItemClick?.(item)}>
                        {body(item)}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </PopoverContent>
    </Popover>
  );
}
