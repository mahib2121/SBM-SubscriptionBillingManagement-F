"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Clock, CloudOff, LinkIcon, Loader2, UserRoundCheck, UsersRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useMe } from "@/features/auth/hooks";
import { getApiError } from "@/lib/errors";
import { formatDate, humanizeEnum } from "@/lib/format";
import { useMerchantStore } from "@/stores/merchant-store";

import { useAcceptInvitation, useInvitation, useSwitchAccount } from "../hooks";
import type { PublicInvitation } from "../types";
import { PublicMessage } from "./public-message";

const ROLE_LABEL = { OWNER: "an owner", ADMIN: "an admin" } as const;

export function InvitationAccept({ token }: { token: string | null }) {
  const invitation = useInvitation(token);

  if (!token) return <InvalidInvitation />;

  if (invitation.isPending) return <InvitationSkeleton />;

  if (invitation.isError) {
    const e = getApiError(invitation.error);
    if (e.status === 404 || e.status === 400) return <InvalidInvitation />;
    if (e.status === 410 || e.code === "INVITATION_EXPIRED") return <ExpiredInvitation />;
    return (
      <PublicMessage
        icon={CloudOff}
        tone="warning"
        title="We can't load this invitation right now"
        actions={
          <Button variant="outline" onClick={() => invitation.refetch()} disabled={invitation.isFetching}>
            {invitation.isFetching && <Loader2 className="animate-spin" />}
            Try again
          </Button>
        }
      >
        {e.isNetworkError ? "Check your connection and try again." : "Something went wrong on our side. Try again in a minute."}
      </PublicMessage>
    );
  }

  const inv = invitation.data;
  if (inv.status === "EXPIRED") return <ExpiredInvitation merchant={inv.merchant.name} />;
  if (inv.status === "REVOKED")
    return (
      <PublicMessage icon={LinkIcon} title="This invitation was withdrawn">
        {inv.merchant.name} cancelled this invitation. Ask them to send a new one if you still need access.
      </PublicMessage>
    );
  if (inv.status === "ACCEPTED") return <AlreadyUsed merchant={inv.merchant.name} />;

  return <PendingInvitation token={token} invitation={inv} />;
}

function PendingInvitation({ token, invitation }: { token: string; invitation: PublicInvitation }) {
  const here = `/invitations/accept?token=${encodeURIComponent(token)}`;
  const me = useMe();
  const accept = useAcceptInvitation(token, invitation.merchant.id);
  const switchAccount = useSwitchAccount(here);
  const router = useRouter();

  const meStatus = me.isError ? getApiError(me.error).status : null;
  const loggedOut = meStatus === 401 || meStatus === 403;
  const user = me.data;
  const emailMismatch =
    !!user && !!invitation.email && user.email.toLowerCase() !== invitation.email.toLowerCase();

  const acceptError = accept.isError ? getApiError(accept.error) : null;
  const inviter = invitation.inviter.name ?? invitation.inviter.email ?? "Someone";

  // Terminal accept errors replace the card.
  if (acceptError?.code === "INVITATION_EXPIRED" || acceptError?.status === 410)
    return <ExpiredInvitation merchant={invitation.merchant.name} />;
  if (acceptError?.code === "INVITATION_NOT_PENDING") return <AlreadyUsed merchant={invitation.merchant.name} />;
  if (acceptError?.code === "MEMBER_ALREADY_EXISTS") {
    const membership = user?.memberships.find((m) => m.merchant.id === invitation.merchant.id);
    return (
      <PublicMessage
        icon={UserRoundCheck}
        tone="success"
        title={`You're already a member of ${invitation.merchant.name}`}
        actions={
          <Button
            onClick={() => {
              if (membership) useMerchantStore.getState().setMerchant(membership.merchant.id, membership.role);
              router.replace("/dashboard");
            }}
          >
            Go to dashboard
          </Button>
        }
      >
        There&apos;s nothing more to do here.
      </PublicMessage>
    );
  }

  return (
    <div className="mx-auto w-full max-w-md rounded-lg border bg-card px-6 py-8 shadow-xs sm:px-8">
      <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-info-soft text-info">
        <UsersRound className="size-6" aria-hidden />
      </div>
      <h1 className="mt-4 text-center text-lg font-semibold tracking-tight">
        Join {invitation.merchant.name}
      </h1>
      <p className="mt-2 text-center text-sm text-muted-foreground">
        <span className="font-medium text-foreground">{inviter}</span> invited you to{" "}
        <span className="font-medium text-foreground">{invitation.merchant.name}</span> as{" "}
        {ROLE_LABEL[invitation.role] ?? humanizeEnum(invitation.role)}.
      </p>

      <dl className="mt-6 grid gap-2 rounded-md border bg-muted/30 px-4 py-3 text-sm">
        {invitation.email && (
          <Row label="Invited email">
            <span className="break-all">{invitation.email}</span>
          </Row>
        )}
        <Row label="Role">{humanizeEnum(invitation.role)}</Row>
        {invitation.expiresAt && <Row label="Expires">{formatDate(invitation.expiresAt, undefined, true)}</Row>}
      </dl>

      <div className="mt-6 grid gap-3">
        {me.isPending ? (
          <Skeleton className="h-10 w-full" />
        ) : loggedOut || !user ? (
          <>
            {me.isError && !loggedOut ? (
              <InlineAlert>We couldn&apos;t check whether you&apos;re logged in. Log in to continue.</InlineAlert>
            ) : null}
            <p className="text-center text-sm text-muted-foreground">
              {invitation.email ? (
                <>
                  Log in or create an account with <span className="font-medium text-foreground">{invitation.email}</span>{" "}
                  to accept.
                </>
              ) : (
                "Log in or create an account to accept."
              )}
            </p>
            <Button asChild size="lg">
              <Link href={`/login?next=${encodeURIComponent(here)}`}>Log in</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href={`/register?next=${encodeURIComponent(here)}`}>Create account</Link>
            </Button>
          </>
        ) : emailMismatch || acceptError?.code === "INVITATION_EMAIL_MISMATCH" ? (
          <>
            <InlineAlert>
              You&apos;re logged in as <span className="font-medium">{user.email}</span>, but this invitation is for{" "}
              <span className="font-medium">{invitation.email ?? "another email address"}</span>. Log in with{" "}
              {invitation.email ?? "the invited email"} to accept.
            </InlineAlert>
            <Button size="lg" onClick={() => switchAccount.mutate()} disabled={switchAccount.isPending}>
              {switchAccount.isPending && <Loader2 className="animate-spin" />}
              Log in with {invitation.email ?? "another account"}
            </Button>
          </>
        ) : (
          <>
            {acceptError && acceptError.status !== 401 && (
              <InlineAlert>{acceptErrorMessage(acceptError)}</InlineAlert>
            )}
            {acceptError?.status === 401 && (
              <InlineAlert>Your session has ended. Log in again to accept.</InlineAlert>
            )}
            {acceptError?.status === 401 ? (
              <Button asChild size="lg">
                <Link href={`/login?next=${encodeURIComponent(here)}`}>Log in</Link>
              </Button>
            ) : (
              <Button size="lg" onClick={() => accept.mutate()} disabled={accept.isPending || accept.isSuccess}>
                {(accept.isPending || accept.isSuccess) && <Loader2 className="animate-spin" />}
                {accept.isSuccess ? "Opening dashboard…" : "Accept invitation"}
              </Button>
            )}
            <p className="text-center text-xs text-muted-foreground">
              Logged in as {user.email}.{" "}
              <button
                type="button"
                className="font-medium text-foreground underline underline-offset-4"
                onClick={() => switchAccount.mutate()}
                disabled={switchAccount.isPending}
              >
                Not you?
              </button>
            </p>
          </>
        )}
      </div>
    </div>
  );
}

function acceptErrorMessage(e: ReturnType<typeof getApiError>): string {
  if (e.isNetworkError) return "Cannot reach the server. Check your connection and try again.";
  if (e.status === 429) return "Too many attempts. Try again shortly.";
  if (e.status === 404) return "This invitation link is not valid.";
  return e.message || "We couldn't accept the invitation. Try again.";
}

function InvalidInvitation() {
  return (
    <PublicMessage icon={LinkIcon} title="This invitation link is not valid">
      Check that you opened the whole link from your email, or ask the person who invited you to send a new one.
    </PublicMessage>
  );
}

function ExpiredInvitation({ merchant }: { merchant?: string }) {
  return (
    <PublicMessage icon={Clock} tone="warning" title="This invitation has expired">
      Invitations are valid for 7 days. Ask {merchant ? `the owner of ${merchant}` : "the person who invited you"} to
      send a new one.
    </PublicMessage>
  );
}

function AlreadyUsed({ merchant }: { merchant: string }) {
  return (
    <PublicMessage
      icon={CheckCircle2}
      title="This invitation has already been used"
      actions={
        <Button asChild variant="outline">
          <Link href="/dashboard">Go to dashboard</Link>
        </Button>
      }
    >
      If you accepted it, you can open {merchant} from your dashboard. Otherwise ask for a new invitation.
    </PublicMessage>
  );
}

function InlineAlert({ children }: { children: React.ReactNode }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-2 rounded-md border border-warning/30 bg-warning-soft px-3 py-2.5 text-sm text-foreground"
    >
      <AlertCircle className="mt-0.5 size-4 shrink-0 text-warning" />
      <p>{children}</p>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="shrink-0 text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium">{children}</dd>
    </div>
  );
}

function InvitationSkeleton() {
  return (
    <div className="mx-auto grid w-full max-w-md justify-items-center gap-3 rounded-lg border bg-card px-6 py-8 shadow-xs" aria-busy>
      <Skeleton className="size-12 rounded-full" />
      <Skeleton className="h-5 w-48" />
      <Skeleton className="h-4 w-64" />
      <Skeleton className="mt-4 h-20 w-full" />
      <Skeleton className="mt-2 h-10 w-full" />
      <span className="sr-only">Loading invitation…</span>
    </div>
  );
}
