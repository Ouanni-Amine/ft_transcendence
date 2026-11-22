import { ReactNode } from "react";

type OrganizationSectionProps = {
  title: string;
  description?: string;
  titleExtra?: ReactNode;
  rightContent?: ReactNode;
  emptyText: string;
  isEmpty: boolean;
  children: ReactNode;
};

export default function OrganizationSection({
  title,
  description,
  titleExtra,
  rightContent,
  emptyText,
  isEmpty,
  children,
}: OrganizationSectionProps) {
  return (
    <section className="space-y-3">
      <div className="flex items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-medium">{title}</h2>
            {titleExtra}
          </div>
          {description && (
            <p className="text-xs text-muted-foreground">{description}</p>
          )}
        </div>

        {rightContent}
      </div>

      <div className="rounded-lg border">
        <ul className="divide-y">
          {isEmpty ? (
            <li className="p-6 text-center text-xs text-muted-foreground">
              {emptyText}
            </li>
          ) : (
            children
          )}
        </ul>
      </div>
    </section>
  );
}
