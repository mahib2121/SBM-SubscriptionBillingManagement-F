import { CloudOff, LinkIcon } from "lucide-react";

import { PublicMessage } from "./public-message";
import { RefreshButton } from "./refresh-button";

/** 404 PAY_LINK_NOT_FOUND: says nothing about whether an invoice or merchant exists. */
export function InvalidPayLink() {
  return (
    <PublicMessage icon={LinkIcon} title="This payment link is not valid">
      Check that you copied the whole link from your email, or ask the sender for a new one.
    </PublicMessage>
  );
}

/** Network error or 5xx while loading the invoice (also covers the backend not being deployed yet). */
export function PayLoadError() {
  return (
    <PublicMessage
      icon={CloudOff}
      tone="warning"
      title="We can't load this invoice right now"
      actions={<RefreshButton />}
    >
      The payment service is temporarily unavailable. Nothing has been charged. Try again in a few minutes.
    </PublicMessage>
  );
}
