import Link from "next/link";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { handleGetMyOrganizations } from "@/server/actions/organization.actions";
import { OrganizationActions } from "./organization-actions";

type OrganizationRole = "ADMIN" | "EDITOR";

type MyOrganization = {
  id: string;
  name: string;
  description: string | null;
  role: OrganizationRole;
  memberCount: number;
  formCount: number;
};

function initials(name: string) {
  if (!name) return "";
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function roleLabel(role: OrganizationRole) {
  return role === "ADMIN" ? "Admin" : "Editor";
}

function RoleMarker({ role }: { role: OrganizationRole }) {
  const isAdmin = role === "ADMIN";

  return (
    <span className="inline-flex items-center gap-1.5 text-dense text-foreground-secondary">
      <span
        aria-hidden="true"
        className={
          isAdmin
            ? "size-1.5 rounded-full bg-primary"
            : "size-1.5 rounded-full bg-muted-foreground/40"
        }
      />
      {roleLabel(role)}
    </span>
  );
}

export default async function OrganizationsPage() {
  const res = await handleGetMyOrganizations();
  if (!res.success) {
    return <p className="p-6 text-sm text-destructive">{res.message}</p>;
  }
  const organizations: MyOrganization[] = res.success ? res.data : [];

  return (
    <div className="mx-auto w-full max-w-content space-y-8 px-4 py-8 md:px-6">
      <header className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1.5">
          <span className="font-mono text-micro font-medium text-muted-foreground">
            Workspace
          </span>
          <h1 className="text-2xl font-medium tracking-tight text-foreground md:text-3xl">
            Organizations
          </h1>
          <p className="text-sm text-muted-foreground">
            Select a workspace to manage its forms and members.
          </p>
        </div>

        <Button
          asChild
          size="sm"
          className="h-control self-start px-4 text-dense sm:self-auto"
        >
          <Link href="/organizations/new">
            <Plus
              aria-hidden="true"
              strokeWidth={1.75}
              className="mr-1.5 size-3.5"
            />
            Create organization
          </Link>
        </Button>
      </header>

      <section aria-labelledby="organizations-heading" className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div className="flex items-center gap-2">
            <h2
              id="organizations-heading"
              className="text-sm font-medium text-foreground"
            >
              Your organizations
            </h2>
            <span className="rounded-md bg-secondary px-1.5 py-0.5 font-mono text-micro font-medium tabular-nums text-muted-foreground">
              {organizations.length}
            </span>
          </div>
          <p className="hidden text-xs text-muted-foreground sm:block">
            Organizations you belong to
          </p>
        </div>

        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <div className="hidden grid-cols-[minmax(0,1fr)_7rem_11rem_3rem] items-center gap-4 border-b border-border px-5 py-3 font-mono text-micro font-medium text-muted-foreground md:grid">
            <span>Organization</span>
            <span>Role</span>
            <span>Details</span>
            <span className="sr-only">Actions</span>
          </div>

          <ul className="divide-y divide-border" role="list">
            {organizations.length === 0 ? (
              <li className="px-5 py-8 text-center text-xs text-muted-foreground">
                No organizations found.
              </li>
            ) : (
              organizations.map((organization) => (
                <li
                  key={organization.id}
                  className="group grid min-h-20 grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 py-4 transition-colors duration-(--dur-fast) ease-snap hover:bg-accent md:grid-cols-[minmax(0,1fr)_7rem_11rem_3rem]"
                >
                  <Link
                    href={`/organizations/${organization.id}/dashboard`}
                    className="flex min-w-0 items-center gap-3.5 focus-visible:outline-none"
                  >
                    <span
                      aria-hidden="true"
                      className="flex size-7 shrink-0 items-center justify-center rounded-md border border-border bg-secondary font-mono text-micro font-medium text-muted-foreground"
                    >
                      {initials(organization.name)}
                    </span>

                    <div className="min-w-0">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <p className="truncate text-sm font-medium text-foreground group-hover:underline">
                          {organization.name}
                        </p>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        {organization.description}
                      </p>
                    </div>
                  </Link>

                  <div className="hidden md:block">
                    <RoleMarker role={organization.role} />
                  </div>

                  <p className="hidden font-mono text-micro tabular-nums text-muted-foreground md:block">
                    {organization.memberCount} members ·{" "}
                    {organization.formCount} forms
                  </p>

                  <div className="justify-self-end">
                    <OrganizationActions
                      organizationId={organization.id}
                      organizationName={organization.name}
                      organizationDescription={organization.description}
                    />
                  </div>

                  <div className="col-span-2 flex items-center justify-between md:hidden">
                    <div className="flex items-center gap-3">
                      <RoleMarker role={organization.role} />
                      <span className="font-mono text-micro tabular-nums text-muted-foreground">
                        {organization.memberCount} members ·{" "}
                        {organization.formCount} forms
                      </span>
                    </div>
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>
      </section>
    </div>
  );
}
