"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

/**
 * Opens a create sheet when the page is visited with `?new=1` and removes
 * that control parameter again when the sheet closes. Also stays in sync when
 * the URL changes through browser navigation.
 */
export function useCreateSheetParam() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [openState, setOpenState] = useState(
    () => searchParams.get("new") === "1",
  );
  const open = openState || searchParams.get("new") === "1";

  function onOpenChange(next: boolean) {
    setOpenState(next);
    if (!next && searchParams.get("new") === "1") {
      const nextParams = new URLSearchParams(searchParams.toString());
      nextParams.delete("new");
      const query = nextParams.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    }
  }

  return { open, onOpenChange };
}
