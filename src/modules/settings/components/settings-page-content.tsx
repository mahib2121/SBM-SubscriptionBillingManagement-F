"use client";

import Link from "next/link";
import { FlaskConical, WalletCards } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/page-header";
import { DetailSkeleton } from "@/components/shared/loading-state";
import { ErrorState } from "@/components/shared/empty-state";
import { getErrorMessage } from "@/lib/api/api-error";
import { useMerchant } from "@/providers/merchant-provider";
import { useMerchantSettings } from "@/modules/settings/hooks/use-settings";
import { MerchantSettingsForm } from "@/modules/settings/components/merchant-settings-form";

export function SettingsPageContent() {
  const { membership } = useMerchant();
  const query = useMerchantSettings();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Merchant settings"
        description="Business details, VAT and invoice defaults for this workspace."
        actions={
          <Button variant="outline" asChild>
            <Link href="/settings/gateways">
              <WalletCards />
              Payment gateways
            </Link>
          </Button>
        }
      />

      {query.isPending ? (
        <DetailSkeleton />
      ) : query.isError || !query.data ? (
        <div className="rounded-xl border bg-card">
          <ErrorState
            title="Merchant settings unavailable"
            message={getErrorMessage(query.error)}
            onRetry={() => void query.refetch()}
          />
        </div>
      ) : (
        <>
          {query.data.isSandbox ? (
            <div className="flex items-start gap-3 rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm text-indigo-900">
              <FlaskConical className="mt-0.5 size-4 shrink-0" />
              <p className="leading-relaxed">
                <span className="font-medium">Sandbox workspace.</span> Billing runs on a
                simulated clock so you can test renewals and overdue flows without real
                charges. Workspace:{" "}
                <span className="font-medium">
                  {membership?.merchant.name ?? query.data.name}
                </span>
                .
              </p>
            </div>
          ) : null}
          <MerchantSettingsForm key={query.data.updatedAt} merchant={query.data} />
        </>
      )}
    </div>
  );
}
