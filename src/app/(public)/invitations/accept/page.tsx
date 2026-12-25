import type { Metadata } from "next";

import { InvitationAccept } from "@/features/invitations/components/invitation-accept";

export const metadata: Metadata = {
  title: "Accept invitation",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

/** /invitations/accept?token=… (plan 6.3). Token read on the server, so no useSearchParams/Suspense needed. */
export default async function AcceptInvitationPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { token } = await searchParams;
  const value = Array.isArray(token) ? token[0] : token;
  return <InvitationAccept token={value?.trim() || null} />;
}
