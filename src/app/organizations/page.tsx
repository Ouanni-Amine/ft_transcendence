import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { handleGetMyOrganizations } from "@/server/actions/organization.actions";
import PageHeader from "@/components/organization/page-header";
import Section from "@/components/organization/section";
import ListRow from "@/components/organization/list-row";
import AvatarCircle from "@/components/organization/avatar-circle";
import ErrorCard from "@/components/organization/error-card";
import OrganizationActions from "./organization-actions";
import { initials } from "@/lib/utils";
import LogoutButton from "@/components/auth/LogoutButton";

export default async function OrganizationsPage() {
  const res = await handleGetMyOrganizations();

  return (
    <div className="mx-auto w-full max-w-content px-4 pt-4 pb-8 md:px-6">
      <div className="flex justify-end mb-2">
        <LogoutButton />
      </div>

      <div className="space-y-6">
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

        {res.success ? (
          <Section
            title="All organizations"
            count={res.data.length}
            emptyText="No organizations found."
          >
            {res.data.map((org) => (
              <ListRow
                key={org.id}
                href={`/organizations/${org.id}/dashboard`}
                avatar={<AvatarCircle>{initials(org.name)}</AvatarCircle>}
                title={org.name}
                subtitle={org.description ?? "No description"}
                role={org.role}
                meta={
                  <span className="flex items-center gap-4 tabular-nums">
                    <span className="flex items-center gap-1">
                      <span className="w-6 text-end">{org.memberCount}</span>
                      members
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-6 text-end">{org.formCount}</span>
                      forms
                    </span>
                  </span>
                }
                action={
                  <OrganizationActions
                    organizationId={org.id}
                    name={org.name}
                    description={org.description}
                    canManage={org.role === "ADMIN"}
                  />
                }
              />
            ))}
          </Section>
        ) : (
          <ErrorCard message={res.message} />
        )}
      </div>
    </div>
  );
}
