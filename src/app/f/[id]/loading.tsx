import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div>
      <div className="h-35 bg-accent" />
      <div className="relative mx-auto max-w-2xl px-4 py-16">
        <Skeleton className="absolute top-0 size-18 -translate-y-1/2 rounded-full border" />

        <div className="mb-8 flex flex-col gap-2">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-20" />
        </div>

        <div className="flex flex-col gap-8">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex flex-col gap-2">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-10 w-full" />
            </div>
          ))}
        </div>

        <Skeleton className="mt-6 h-10 w-28" />
      </div>
    </div>
  );
}
