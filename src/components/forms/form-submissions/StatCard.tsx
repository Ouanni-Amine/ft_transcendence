import { cn } from "cn";

export const StatCard = ({
  title,
  value,
  className,
}: {
  title: string;
  value: string;
  className?: string;
}) => {
  return (
    <div
      className={cn(
        "flex p-2 md:p-4 flex-col gap-0.5 border rounded-sm md:rounded-md w-full",
        className,
      )}
    >
      <span className="text-muted-foreground font-medium">{title}</span>
      <span className="font-bold text-lg">{value}</span>
    </div>
  );
};
