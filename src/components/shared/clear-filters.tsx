"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Button } from "@/components/ui/button";

/** Next action for a filtered list with no results: back to the same list without its filters. */
export function ClearFiltersButton() {
  const pathname = usePathname();
  return (
    <Button asChild size="sm" variant="outline">
      <Link href={pathname}>Clear filters</Link>
    </Button>
  );
}
