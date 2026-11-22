import { Skeleton } from "@/components/ui/skeleton";

// Same layout as ThankYouPage: centered title, message, button
export default function Loading() {
  return (
    <div className="flex flex-col items-center gap-4 px-6 py-14">
      <div className="flex flex-col items-center gap-2">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-4 w-56" />
      </div>
      <Skeleton className="mt-2 h-10 w-32" />
    </div>
  );
}
