import { ShieldCheck, UserMinus, UserPlus } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

import OrganizationPageHeader from "@/components/organization/organization-page-header";
import OrganizationSection from "@/components/organization/organization-section";
import ListRow from "@/components/organization/list-row";
import RowActionsMenu from "@/components/organization/row-actions-menu";

import {
  getMembers,
  getOrganizationInvitations,
} from "@/server/actions/organization.actions";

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

function formatJoinDate(dateInput: string | Date) {
  const date = new Date(dateInput);
  return `Joined ${date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })}`;
}

export default async function MembersPage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
  const { organizationId } = await params;

  const membersRes = await getMembers(organizationId);
  const invitationsRes = await getOrganizationInvitations(organizationId);

  if (!membersRes.success) {
    return (
      <div className="flex flex-col items-center justify-center p-10">
        <div className="rounded-md border border-destructive/30 bg-destructive/15 p-4 text-center text-xs text-destructive">
          {membersRes.message}
        </div>
      </div>
    );
  }

  const { members, myUserId } = membersRes.data;
  const pendingInvitations = invitationsRes.success ? invitationsRes.data : [];

  return (
    <div className="space-y-8 pb-10">
      <header className="flex flex-col gap-4 border-b pb-6 sm:flex-row sm:items-end sm:justify-between">
        <OrganizationPageHeader
          eyebrow=""
          title="Members"
          description="manage access for your workspace."
        />
        <Button
          type="button"
          size="sm"
          className="h-8 px-4 text-xs font-medium"
          // onClick={}
        >
          <UserPlus strokeWidth={2} className="mr-1.5 size-3.5" />
          Invite member
        </Button>
      </header>

      <OrganizationSection
        title="Members"
        titleExtra={
          <span className="rounded-full bg-secondary px-2 py-0.5 text-xs">
            {members.length}
          </span>
        }
        rightContent={
          <p className="text-xs text-muted-foreground">
            Admins can manage access
          </p>
        }
        emptyText="No members found."
        isEmpty={members.length === 0}
      >
        {members.map((member) => (
          <ListRow
            key={member.userId}
            avatarText={initials(member.user.name)}
            title={member.user.name}
            subtitle={member.user.email}
            role={member.role}
            metaText={formatJoinDate(member.createdAt)}
            action={
              member.userId === myUserId ? (
                <span className="text-xs text-muted-foreground">You</span>
              ) : (
                <RowActionsMenu menuLabel="Member actions">
                  <DropdownMenuItem className="cursor-pointer text-xs">
                    <ShieldCheck className="mr-2 size-3.5" />
                    {member.role === "ADMIN" ? "Make editor" : "Make admin"}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant="destructive"
                    className="cursor-pointer text-xs"
                  >
                    <UserMinus className="mr-2 size-3.5" />
                    Remove member
                  </DropdownMenuItem>
                </RowActionsMenu>
              )
            }
          />
        ))}
      </OrganizationSection>

      <OrganizationSection
        title="Pending invitations"
        description="Invitations expire automatically after seven days."
        rightContent={
          <span className="rounded-full bg-secondary px-2 py-0.5 text-xs">
            {pendingInvitations.length} pending
          </span>
        }
        emptyText="No pending invitations."
        isEmpty={pendingInvitations.length === 0}
      >
        {pendingInvitations.map((invitation) => (
          <ListRow
            key={invitation.id}
            showMailIcon
            title={invitation.email}
            subtitle="Invitation pending"
            role={invitation.role}
            metaText="Expires soon"
            showClockIcon
            action={
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="text-destructive hover:bg-destructive/50 hover:text-destructive"
              >
                Revoke
              </Button>
            }
          />
        ))}
      </OrganizationSection>
    </div>
  );
}
