"use client";

import { useEffect, useState } from "react";
import { Check, Copy, ExternalLink, Link2, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { getErrorMessage } from "@/lib/api/api-error";
import { useCreatePayLink } from "@/modules/invoices/hooks/use-invoices";
import type { Invoice } from "@/modules/invoices/types/invoices.types";

interface PayLinkDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  invoice: Invoice;
}

export function PayLinkDialog(props: PayLinkDialogProps) {
  if (!props.open) return null;
  return <PayLinkDialogContent {...props} />;
}

function PayLinkDialogContent({ open, onOpenChange, invoice }: PayLinkDialogProps) {
  const mutation = useCreatePayLink();
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const mutate = mutation.mutate;

  useEffect(() => {
    mutate(invoice.id, {
      onSuccess: (link) => setUrl(link),
      onError: (cause) => setError(getErrorMessage(cause)),
    });
  }, [invoice.id, mutate]);

  function retry() {
    setError(null);
    setUrl(null);
    mutate(invoice.id, {
      onSuccess: (link) => setUrl(link),
      onError: (cause) => setError(getErrorMessage(cause)),
    });
  }

  async function copyLink() {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Payment link copied");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy automatically. Select and copy the link manually.");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Payment link</DialogTitle>
          <DialogDescription>
            Share this secure link with the customer so they can pay invoice{" "}
            {invoice.number} online.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          {mutation.isPending ? (
            <div className="space-y-2">
              <Skeleton className="h-9 w-full" />
              <p className="text-xs text-muted-foreground">Generating a secure link…</p>
            </div>
          ) : error ? (
            <div
              role="alert"
              className="space-y-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700"
            >
              <p>{error}</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={retry}
                className="bg-card"
              >
                <RefreshCw />
                Try again
              </Button>
            </div>
          ) : url ? (
            <div className="flex items-center gap-2 rounded-lg border bg-zinc-50 p-2">
              <Link2 className="ml-1.5 size-4 shrink-0 text-muted-foreground" />
              <p className="min-w-0 flex-1 truncate font-mono text-xs text-zinc-700">
                {url}
              </p>
              <Button type="button" variant="outline" size="sm" onClick={() => void copyLink()}>
                {copied ? <Check /> : <Copy />}
                {copied ? "Copied" : "Copy"}
              </Button>
            </div>
          ) : null}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          {url ? (
            <Button asChild>
              <a href={url} target="_blank" rel="noopener noreferrer">
                <ExternalLink />
                Open link
              </a>
            </Button>
          ) : null}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
