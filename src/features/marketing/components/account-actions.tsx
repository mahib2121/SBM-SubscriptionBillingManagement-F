import { cookies } from "next/headers";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Variant = "nav" | "primary";

async function hasSession() {
  const store = await cookies();
  return store.has("accessToken") || store.has("refreshToken");
}

/** What a logged-out visitor sees. Also the Suspense fallback, so the first paint never shifts for them. */
export function GuestActions({
  variant,
  className,
}: {
  variant: Variant;
  className?: string;
}) {
  if (variant === "nav") {
    return (
      <div className={cn("flex items-center gap-2", className)}>
        <Button asChild variant="ghost">
          <Link href="/login">Log in</Link>
        </Button>
        <Button asChild>
          <Link href="/register">Create account</Link>
        </Button>
      </div>
    );
  }
  return (
    <Button asChild size="lg" className={className}>
      <Link href="/register">Create account</Link>
    </Button>
  );
}

/**
 * Reads the session cookie (httpOnly, so only the server can see it) and swaps the account
 * buttons for "Open dashboard". Render it inside <Suspense fallback={<GuestActions …/>}>.
 */
export async function AccountActions({
  variant,
  className,
}: {
  variant: Variant;
  className?: string;
}) {
  if (!(await hasSession()))
    return <GuestActions variant={variant} className={className} />;
  return (
    <Button
      asChild
      size={variant === "nav" ? "default" : "lg"}
      className={className}
    >
      <Link href="/dashboard">Open dashboard</Link>
    </Button>
  );
}
