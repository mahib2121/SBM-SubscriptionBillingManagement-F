import type { Metadata } from "next";
import Link from "next/link";
import { KeyRound } from "lucide-react";
import { AuthShell } from "@/modules/auth/components/auth-shell";

export const metadata: Metadata = { title: "Reset password" };

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      title="Reset your password"
      description="Password recovery is managed by your workspace administrator."
      footer={
        <Link href="/login" className="font-medium text-primary hover:underline">
          Back to sign in
        </Link>
      }
    >
      <div className="rounded-xl border bg-card p-5">
        <div className="flex size-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
          <KeyRound className="size-5" />
        </div>
        <h3 className="mt-4 text-sm font-semibold text-zinc-900">
          Self-service reset is not available yet
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
          There is no documented password-reset endpoint in the billing API yet.
          Contact the owner of your merchant workspace or your platform
          administrator to regain access.
        </p>
      </div>
    </AuthShell>
  );
}
