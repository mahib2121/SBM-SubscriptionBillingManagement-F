import Link from "next/link";

import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-7 items-center justify-center rounded-md bg-primary text-[13px] font-semibold text-primary-foreground",
        className,
      )}
    >
      L
    </span>
  );
}

export function Brand({
  href = "/",
  className,
  showMark = true,
  gradient = false,
}: {
  href?: string;
  className?: string;
  showMark?: boolean;
  gradient?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn("flex items-center gap-2 font-semibold tracking-tight", className)}
    >
      {showMark && <BrandMark />}
      <span
        className={cn(
          gradient &&
            "bg-gradient-to-r from-[#2336c9] via-[#3f51e0] to-[#6e80f5] bg-clip-text text-xl font-bold tracking-tight text-transparent sm:text-[1.4rem]",
        )}
      >
        Ledgerly
      </span>
    </Link>
  );
}
