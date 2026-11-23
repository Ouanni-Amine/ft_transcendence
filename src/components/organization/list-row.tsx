import Link from "next/link";
import { ReactNode } from "react";
import type { OrganizationRole } from "@/generated/prisma/enums";
import { ROLE_STYLES } from "@/lib/organization";

type ListRowProps = {
  avatar: ReactNode;
  title: string;
  subtitle: string;
  role: OrganizationRole;
  meta?: ReactNode;
  action?: ReactNode;
  href?: string;
};

export default function ListRow({
  avatar,
  title,
  subtitle,
  role,
  meta,
  action,
  href,
}: ListRowProps) {
  const content = (
    <>
      {avatar}
      <div className="min-w-0">
        <p className="text-sm font-medium truncate">{title}</p>
        <p className="text-xs text-muted-foreground truncate">{subtitle}</p>
      </div>
    </>
  );

  return (
    <li
      className={
        href
          ? "flex flex-wrap items-center justify-between gap-4 p-4 hover:bg-accent"
          : "flex flex-wrap items-center justify-between gap-4 p-4"
      }
    >
      {href ? (
        <Link href={href} className="flex flex-1 items-center min-w-0 gap-3">
          {content}
        </Link>
      ) : (
        <div className="flex flex-1 items-center min-w-0 gap-3">{content}</div>
      )}

      <div className="flex items-center shrink-0 gap-4 text-xs text-muted-foreground">
        <RoleBadge role={role} />
        {meta && <span className="hidden sm:block">{meta}</span>}
        {action}
      </div>
    </li>
  );
}

function RoleBadge({ role }: { role: OrganizationRole }) {
  const { label, dot } = ROLE_STYLES[role];
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`size-2 rounded-full ${dot}`} />
      {label}
    </span>
  );
}
