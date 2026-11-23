import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";

import PageHeader from "@/components/organization/page-header";
import Section from "@/components/organization/section";
import ListRow from "@/components/organization/list-row";
import AvatarCircle from "@/components/organization/avatar-circle";
import ErrorMessage from "@/components/organization/error-message";
import { initials, formatDate } from "@/lib/format";

import {
  getMembers,
  getOrganizationInvitations,
} from "@/server/actions/organization.actions";
import InviteMember from "./invite-member";
import MemberActions from "./member-actions";

export default async function MembersPage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
  const { organizationId } = await params;

  const [membersRes, invitationsRes] = await Promise.all([
    getMembers(organizationId),
    getOrganizationInvitations(organizationId),
  ]);

  if (!membersRes.success) return <ErrorMessage message={membersRes.message} />;

  const { members, myUserId, myRole } = membersRes.data;
  const canManage = myRole === "ADMIN";
  const invitations = invitationsRes.success ? invitationsRes.data : [];

  return (
    <div className="pb-10 space-y-6">
      <PageHeader
        title="Members"
        description={
          canManage
            ? "Manage access for your workspace."
            : "View the members of this workspace."
        }
        action={canManage && <InviteMember organizationId={organizationId} />}
      />

      <Section
        title="All members"
        count={members.length}
        emptyText="No members found."
        action={
          canManage && (
            <p className="text-xs text-muted-foreground">
              Admins can manage access
            </p>
          )
        }
      >
        {members.map((member) => (
          <ListRow
            key={member.userId}
            avatar={<AvatarCircle>{initials(member.user.name)}</AvatarCircle>}
            title={member.user.name}
            subtitle={member.user.email}
            role={member.role}
            meta={`Joined ${formatDate(member.createdAt)}`}
            action={
              member.userId === myUserId ? (
                <span className="text-xs text-muted-foreground">You</span>
              ) : (
                canManage && (
                  <MemberActions
                    organizationId={organizationId}
                    userId={member.userId}
                    name={member.user.name}
                    role={member.role}
                  />
                )
              )
            }
          />
        ))}
      </Section>

      {canManage && (
        <Section
          title="Pending invitations"
          description="Invitations expire automatically after seven days."
          count={invitations.length}
          emptyText="No pending invitations."
        >
          {invitations.map((invitation) => (
            <ListRow
              key={invitation.id}
              avatar={
                <AvatarCircle>
                  <Mail className="size-4" />
                </AvatarCircle>
              }
              title={invitation.email}
              subtitle="Invitation pending"
              role={invitation.role}
              action={
                <Button variant="ghost" size="sm" className="text-destructive">
                  Revoke
                </Button>
              }
            />
          ))}
        </Section>
      )}
    </div>
  );
}
