import { Skeleton } from "@/components/ui/skeleton";

export default function PayLoading() {
  return (
    <div className="mx-auto w-full max-w-2xl overflow-hidden rounded-lg border bg-card shadow-xs" aria-busy>
      <div className="flex items-center gap-3 border-b px-5 py-5 sm:px-8">
        <Skeleton className="size-10" />
        <div className="grid flex-1 gap-2">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-3 w-28" />
        </div>
        <Skeleton className="h-5 w-16 rounded-full" />
      </div>
      <div className="grid gap-2 px-5 py-6 sm:px-8">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-8 w-48" />
      </div>
      <div className="grid gap-3 border-t px-5 py-6 sm:px-8">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-2/3" />
      </div>
      <div className="border-t bg-muted/30 px-5 py-6 sm:px-8">
        <Skeleton className="h-11 w-full" />
      </div>
      <span className="sr-only">Loading invoice…</span>
    </div>
  );
}
