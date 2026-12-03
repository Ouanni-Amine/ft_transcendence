import { ActionResult } from "@/types/organization.types";
import { sendEmail } from "@/lib/resend";
import { OrganizationRole } from "@/generated/prisma/enums";

type InvitationEmailParams = {
  to: string;
  inviterName: string;
  organizationName: string;
  role: OrganizationRole;
  token: string;
};

export async function sendInvitationEmail({
  to,
  inviterName,
  organizationName,
  role,
  token,
}: InvitationEmailParams): Promise<ActionResult<null>> {
  const inviteUrl = `${process.env.NEXT_PUBLIC_URL}/invitations/${token}`;

  return sendEmail({
    to,
    subject: `Invitation to join ${organizationName}`,
    html: `
    <p>Hello,</p>
    <p>${inviterName} has invited you to join <strong>${organizationName}</strong> as ${role}.</p>
    <p><a href="${inviteUrl}">View invitation</a></p>
    <p>This invitation expires in 7 days.</p>
    <p>If you did not expect this invitation, you can ignore this email.</p>
  `,
  });
}
