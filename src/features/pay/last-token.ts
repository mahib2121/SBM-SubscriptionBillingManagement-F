"use client";

import { useSyncExternalStore } from "react";

/** sessionStorage key set by the Pay button before redirecting to Stripe (plan 6.1). */
export const LAST_PAY_TOKEN_KEY = "lastPayToken";

export function saveLastPayToken(token: string) {
  try {
    window.sessionStorage.setItem(LAST_PAY_TOKEN_KEY, token);
  } catch {
    // Private mode / storage disabled: the success page then shows the generic confirmation.
  }
}

function read(): string | null {
  try {
    return window.sessionStorage.getItem(LAST_PAY_TOKEN_KEY);
  } catch {
    return null;
  }
}

const subscribe = () => () => {};

/**
 * The last pay token, read after hydration.
 * `undefined` while rendering on the server / before hydration, `null` when there is none.
 */
export function useLastPayToken(): string | null | undefined {
  return useSyncExternalStore(subscribe, read, () => undefined);
}
