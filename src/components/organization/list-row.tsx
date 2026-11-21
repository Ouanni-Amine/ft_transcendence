import { ReactNode } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Clock3, Mail } from "lucide-react";
import type { OrganizationRole } from "@/generated/prisma/enums";

type ListRowProps = {
  title: string;
  subtitle: string;
  role: OrganizationRole;
  metaText: string;
  avatarText?: string;
  showMailIcon?: boolean;
  showClockIcon?: boolean;
  action?: ReactNode;
};

export default function ListRow({
  title,
  subtitle,
  role,
  metaText,
  avatarText,
  showMailIcon = false,
  showClockIcon = false,
  action,
}: ListRowProps) {
  const isAdmin = role === "ADMIN";

  return (
    <li className="flex flex-wrap items-center justify-between gap-4 p-4">
      <div className="flex items-center gap-3">
        {showMailIcon ? (
          <div className="flex size-8 items-center justify-center rounded-full bg-secondary text-muted-foreground">
            <Mail className="size-4" />
          </div>
        ) : (
          <Avatar className="size-8">
            <AvatarFallback className="text-xs">{avatarText}</AvatarFallback>
          </Avatar>
        )}
        <div>
          <p className="text-sm font-medium">{title}</p>
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
          <span
            className={`size-2 rounded-full ${
              isAdmin ? "bg-primary" : "bg-muted-foreground"
            }`}
          />
          {isAdmin ? "Admin" : "Editor"}
        </span>

        <span className="hidden items-center gap-1 text-xs text-muted-foreground sm:flex">
          {showClockIcon && <Clock3 className="size-3.5" />}
          {metaText}
        </span>

        {action}
      </div>
    </li>
  );
}
