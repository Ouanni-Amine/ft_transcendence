import { CircleAlert } from "lucide-react";

export default function ErrorCard({ message }: { message: string }) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive">
      <CircleAlert className="size-4 shrink-0" />
      {message}
    </div>
  );
}
