import { Skeleton } from "@/components/ui/skeleton";

// Same layout as EditForm: title, question cards (label + field), "Add question" button
export default function Loading() {
  return (
    <div className="mt-20 mb-20 w-full space-y-5">
      <Skeleton className="h-8 w-64" />

      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="flex flex-col gap-2">
          <Skeleton className="h-6 w-56" />
          <Skeleton className="h-10 w-full" />
        </div>
      ))}

      <Skeleton className="h-10 w-36" />
    </div>
  );
}
