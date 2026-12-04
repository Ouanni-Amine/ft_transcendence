import { Mail } from "lucide-react";

import PageHeader from "@/components/organization/page-header";
import Section from "@/components/organization/section";
import ListRow from "@/components/organization/list-row";
import AvatarCircle from "@/components/organization/avatar-circle";
import ErrorCard from "@/components/organization/error-card";
import TimeMeta from "@/components/organization/time-meta";
import { initials } from "@/lib/format";

import { getMembers } from "@/server/actions/organization.actions";
import { getOrganizationInvitations } from "@/server/actions/invitation.actions";
import InviteMember from "./invite-member";
import MemberActions from "./member-actions";
import RevokeInvitationButton from "./revoke-invitation-button";
import LeaveOrganizationMenu from "./leave-organization-menu";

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

  const canManage = membersRes.success && membersRes.data.myRole === "ADMIN";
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
        action={
          <InviteMember organizationId={organizationId} canManage={canManage} />
        }
      />

      {membersRes.success ? (
        <>
          <Section
            title="All members"
            count={membersRes.data.members.length}
            emptyText="No members found."
            action={
              canManage && (
                <p className="text-xs text-muted-foreground">
                  Admins can manage access
                </p>
              )
            }
          >
            {membersRes.data.members.map((member) => (
              <ListRow
                key={member.userId}
                avatar={
                  <AvatarCircle>{initials(member.user.name)}</AvatarCircle>
                }
                title={member.user.name}
                subtitle={member.user.email}
                role={member.role}
                meta={
                  <TimeMeta
                    value={member.createdAt}
                    prefix="Joined"
                    suffix="ago"
                  />
                }
                action={
                  member.userId === membersRes.data.myUserId ? (
                    <LeaveOrganizationMenu organizationId={organizationId} />
                  ) : (
                    <MemberActions
                      organizationId={organizationId}
                      userId={member.userId}
                      name={member.user.name}
                      role={member.role}
                      canManage={canManage}
                    />
                  )
                }
              />
            ))}
          </Section>

          {canManage && (
            <Section
              title="Pending invitations"
              description="Invitations expire after seven days."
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
                  meta={<TimeMeta value={invitation.expiresAt} suffix="left" />}
                  action={
                    <RevokeInvitationButton
                      organizationId={organizationId}
                      invitationId={invitation.id}
                      email={invitation.email}
                    />
                  }
                />
              ))}
            </Section>
          )}
        </>
      ) : (
        <ErrorCard message={membersRes.message} />
      )}
    </div>
  );
}
