import { ReactNode } from "react";

type OrganizationPageHeaderProps = {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
};

export default function OrganizationPageHeader({
  eyebrow,
  title,
  description,
  action,
}: OrganizationPageHeaderProps) {
  return (
    <>
      <div>
        <p className="text-xs uppercase text-muted-foreground">{eyebrow}</p>
        <h1 className="text-2xl font-semibold">{title}</h1>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>

      {action}
    </>
  );
}
