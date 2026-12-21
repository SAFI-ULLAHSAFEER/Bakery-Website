import { Skeleton } from "@/components/ui/skeleton";

export default function PosLoading() {
  return (
    <div className="container-page space-y-4 py-6" role="status" aria-live="polite">
      <Skeleton className="h-8 w-48" />
      <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((key) => (
            <Skeleton key={key} className="h-28" />
          ))}
        </div>
        <Skeleton className="h-80" />
      </div>
      <span className="sr-only">Loading till…</span>
    </div>
  );
}
