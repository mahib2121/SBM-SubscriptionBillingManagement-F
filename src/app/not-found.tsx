import Link from "next/link";
import { FileQuestion } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-zinc-100 text-zinc-500">
        <FileQuestion className="size-5" />
      </div>
      <p className="mt-5 text-xs font-semibold tracking-[0.16em] text-muted-foreground uppercase">
        404
      </p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950">
        Page not found
      </h1>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
        The page you are looking for does not exist or may have been moved.
      </p>
      <Link
        href="/dashboard"
        className="mt-6 inline-flex h-9 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
      >
        Back to dashboard
      </Link>
    </div>
  );
}
