import { Skeleton } from "@/components/ui/skeleton";
import { PAGE_SIZE } from "@/types/forms.types";

// Same layout as FormList: title, search + sort, status tabs, form cards, pagination
export default function Loading() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4">
      <div className="flex items-center gap-2">
        <Skeleton className="h-7 w-48" />
        <Skeleton className="size-9" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex w-full items-center gap-2 sm:w-auto">
          <Skeleton className="h-9 flex-1 sm:w-48 sm:flex-none" />
          <Skeleton className="size-9" />
          <Skeleton className="size-9" />
        </div>
        <Skeleton className="h-9 w-full sm:w-72" />
      </div>

      <div className="flex flex-col gap-2">
        {Array.from({ length: PAGE_SIZE }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full rounded-lg" />
        ))}
      </div>

      <Skeleton className="mx-auto h-9 w-64" />
    </div>
  );
}
