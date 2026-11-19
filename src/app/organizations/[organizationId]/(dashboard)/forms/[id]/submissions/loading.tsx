import { Skeleton } from "@/components/ui/skeleton";

// Same layout as the submissions page: header, tab, stat cards, toolbar, edge-to-edge table
export default function Loading() {
  return (
    <div data-full-width className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Skeleton className="h-7 w-56" />
          <Skeleton className="h-5 w-16" />
        </div>
        <div className="flex gap-1">
          <Skeleton className="h-8 w-24" />
          <Skeleton className="h-8 w-20" />
        </div>
      </div>

      <div className="border-b pb-2">
        <Skeleton className="h-5 w-28" />
      </div>

      <div className="grid w-full grid-cols-2 gap-1 sm:grid-cols-3 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton
            key={i}
            className={i === 3 ? "hidden h-20 md:block" : "h-20"}
          />
        ))}
      </div>

      <div className="flex items-center justify-between gap-2">
        <Skeleton className="h-9 w-full max-w-sm" />
        <div className="flex gap-2">
          <Skeleton className="h-9 w-24" />
          <Skeleton className="h-9 w-28" />
        </div>
      </div>

      <div className="-mx-5 border-y md:-mx-8">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="border-b px-5 py-4 last:border-b-0 md:px-8">
            <Skeleton className="h-4 w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
