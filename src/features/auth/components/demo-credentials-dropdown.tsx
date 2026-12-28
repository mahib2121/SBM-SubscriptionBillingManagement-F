"use client";

import { ChevronDown, KeyRound } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

export const DEMO_CREDENTIALS_EVENT = "ledgerly:demo-credentials";

export interface DemoCredentialSelection {
  role: string;
  email: string;
  password: string;
}

const DEMO_PASSWORD = "Test@1234";

const DEMO_ROLES: readonly DemoCredentialSelection[] = [
  {
    role: "Owner (+ Multi-Merchant)",
    email: "owner1@programminghero.com",
    password: DEMO_PASSWORD,
  },
  {
    role: "Owner",
    email: "owner1@ledgerly.com",
    password: DEMO_PASSWORD,
  },
  {
    role: "Admin",
    email: "admin1@ledgerly.com",
    password: DEMO_PASSWORD,
  },
  {
    role: "Platform Admin",
    email: "platform_admin1@ledgerly.com",
    password: DEMO_PASSWORD,
  },
] as const;

export function DemoCredentialsDropdown() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  if (pathname !== "/login") {
    return null;
  }

  const handleSelect = (entry: DemoCredentialSelection) => {
    window.dispatchEvent(
      new CustomEvent<DemoCredentialSelection>(DEMO_CREDENTIALS_EVENT, {
        detail: entry,
      }),
    );
    setOpen(false);
    toast.success(`Demo credentials filled for ${entry.role}`);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-card px-2.5 text-xs font-medium whitespace-nowrap text-foreground shadow-xs transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        <KeyRound className="size-3.5 shrink-0 text-primary" aria-hidden />
        <span>Demo Log in Credentials</span>
        <ChevronDown
          className={`size-3.5 shrink-0 text-muted-foreground transition-transform duration-200 ease-out ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden
        />
      </button>

      <div
        role="menu"
        aria-label="Demo Log in Credentials"
        aria-hidden={!open}
        className={`absolute left-1/2 z-50 mt-2 w-72 -translate-x-1/2 origin-top rounded-lg border border-border bg-popover p-2 text-popover-foreground shadow-lg transition-all duration-200 ease-out ${
          open
            ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
            : "pointer-events-none -translate-y-1.5 scale-95 opacity-0"
        }`}
      >
        <p className="px-2.5 pt-1.5 pb-2 text-xs leading-relaxed text-muted-foreground">
          You can test the system with our preseeded credentials: log in as :
        </p>
        <div className="flex flex-col gap-0.5 border-t border-border pt-1.5">
          {DEMO_ROLES.map((entry) => (
            <button
              key={entry.role}
              type="button"
              role="menuitem"
              tabIndex={open ? 0 : -1}
              onClick={() => handleSelect(entry)}
              className="flex w-full cursor-pointer items-center rounded-md px-2.5 py-2 text-left text-sm font-medium text-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground focus-visible:outline-none"
            >
              {entry.role}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
