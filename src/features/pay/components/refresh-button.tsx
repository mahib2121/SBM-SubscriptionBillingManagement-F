"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, RotateCw } from "lucide-react";

import { Button } from "@/components/ui/button";

/** Re-runs the server component (pay page) without a full reload. */
export function RefreshButton({ label = "Try again" }: { label?: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <Button variant="outline" disabled={pending} onClick={() => start(() => router.refresh())}>
      {pending ? <Loader2 className="animate-spin" /> : <RotateCw />}
      {label}
    </Button>
  );
}
