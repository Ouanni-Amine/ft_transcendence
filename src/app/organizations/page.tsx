import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { handleGetMyOrganizations } from "@/server/actions/organization.actions";
import PageHeader from "@/components/organization/page-header";
import Section from "@/components/organization/section";
import ListRow from "@/components/organization/list-row";
import AvatarCircle from "@/components/organization/avatar-circle";
import ErrorMessage from "@/components/organization/error-message";
import OrganizationActions from "./organization-actions";
import { initials } from "@/lib/utils";

type OrganizationRole = "ADMIN" | "EDITOR";

type MyOrganization = {
  id: string;
  name: string;
  description: string | null;
  role: OrganizationRole;
  memberCount: number;
  formCount: number;
};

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

  if (!res.success) return <ErrorMessage message={res.message} />;

  const organizations = res.data;

  return (
    <div className="mx-auto w-full max-w-content px-4 py-8 md:px-6 space-y-6">
      <PageHeader
        eyebrow="Workspace"
        title="Organizations"
        description="Select a workspace to manage its forms and members."
        action={
          <Button size="sm" asChild>
            <Link href="/organizations/new">
              <Plus className="size-3.5 mr-2" />
              Create organization
            </Link>
          </Button>
        }
      />

      <Section
        title="Your organizations"
        description="Organizations you belong to"
        count={organizations.length}
        emptyText="No organizations found."
      >
        {organizations.map((org) => (
          <ListRow
            key={org.id}
            href={`/organizations/${org.id}/dashboard`}
            avatar={<AvatarCircle>{initials(org.name)}</AvatarCircle>}
            title={org.name}
            subtitle={org.description ?? "No description"}
            role={org.role}
            meta={`${org.memberCount} members · ${org.formCount} forms`}
            action={
              <OrganizationActions
                organizationId={org.id}
                name={org.name}
                description={org.description}
              />
            }
          />
        ))}
      </Section>
    </div>
  );
}
