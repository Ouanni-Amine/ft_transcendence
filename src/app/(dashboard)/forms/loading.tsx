import { Skeleton } from "@/components/ui/skeleton";

// Shown while the forms page loads.
// Grey blocks with the same shape as the real page (header, filters, list).
export default function Loading() {
  return (
    <div className="flex w-full flex-col gap-4">
      {/* Header: title + "New form" button */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-6 w-24" />
          <Skeleton className="h-4 w-48" />
        </div>
        <Skeleton className="h-9 w-28" />
      </div>

      {/* Filters + search */}
      <div className="flex justify-between">
        <Skeleton className="h-8 w-72" />
        <Skeleton className="h-8 w-56" />
      </div>

      {/* Form rows */}
      <div className="flex flex-col gap-2">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-2">
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-3 w-64" />
            </div>
            <Skeleton className="h-5 w-20" />
          </div>
        ))}
      </div>
    </div>
  );
}
