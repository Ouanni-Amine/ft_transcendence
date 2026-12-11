"use server";
import { OrganizationRole } from "@/generated/prisma/enums";
import { getCurrentUser } from "@/lib/auth";
import { sendInvitationEmail } from "@/lib/email";
import { requireAdmin } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { inviteMemberSchema } from "@/schemas/organization.schema";
import {
  ActionResult,
  OrganizationInvitationItem,
} from "@/types/organization.types";
import { createHash, randomBytes } from "crypto";
import { getRecipientUserIds, Notify } from "../services/notification.service";

export type InvitationPreview = {
  organizationId: string;
  organizationName: string;
  role: OrganizationRole;
  expiresAt: Date;
};

const WEEK = 7 * 24 * 60 * 60 * 1000;

export async function handleRevokeInvitation(
  organizationId: string,
  invitationId: string,
): Promise<ActionResult<null>> {
  try {
    const access = await requireAdmin(organizationId);
    if (!access.success) return { success: false, message: access.message };

    const invitation = await prisma.organizationInvitation.findFirst({
      where: { id: invitationId, organizationId, status: "PENDING" },
      select: { id: true },
    });

    if (!invitation) {
      return { success: false, message: "Invalid invitation" };
    }

    await prisma.organizationInvitation.update({
      where: { id: invitation.id },
      data: { status: "REVOKED" },
    });

    return { success: true, data: null };
  } catch (error) {
    console.error("handleRevokeInvitation:", error);
    return { success: false, message: "Internal server error" };
  }
}

async function canInvite(
  organizationId: string,
  email: string,
): Promise<ActionResult<{ userId: string }>> {
  const invite = await prisma.user.findUnique({
    where: { email },
    select: { id: true, emailVerifiedAt: true },
  });

  if (!invite || !invite.emailVerifiedAt) {
    return {
      success: false,
      message: "No user with this email",
    };
  }

  const existingMember = await prisma.orgMember.findFirst({
    where: { organizationId, user: { email } },
    select: { id: true },
  });

  if (existingMember) {
    return { success: false, message: "User is already a member" };
  }

  const pendingInvitation = await prisma.organizationInvitation.findFirst({
    where: {
      organizationId,
      email,
      status: "PENDING",
      expiresAt: { gt: new Date() },
    },
    select: { id: true },
  });

  if (pendingInvitation) {
    return { success: false, message: "An invitation is already pending" };
  }

  return { success: true, data: { userId: invite.id } };
}

export async function handleInviteMember(
  organizationId: string,
  email: string,
  role: OrganizationRole,
): Promise<ActionResult<null>> {
  try {
    const user = await getCurrentUser();
    if (!user) return { success: false, message: "Not authenticated" };

    const access = await requireAdmin(organizationId);
    if (!access.success) return { success: false, message: access.message };

    const parsed = inviteMemberSchema.safeParse({ email });
    if (!parsed.success) {
      return { success: false, message: parsed.error.issues[0].message };
    }

    const cleanEmail = parsed.data.email;

    if (role !== "ADMIN" && role !== "EDITOR") {
      return { success: false, message: "Invalid role" };
    }

    const organization = await prisma.organization.findUnique({
      where: { id: organizationId },
      select: { name: true },
    });

    if (!organization) {
      return { success: false, message: "Organization not found" };
    }

    const inviteCheck = await canInvite(organizationId, cleanEmail);
    if (!inviteCheck.success) return inviteCheck;

    const token = randomBytes(32).toString("hex");
    const tokenHash = createHash("sha256").update(token).digest("hex");

    const invitation = await prisma.organizationInvitation.create({
      data: {
        organizationId,
        email: cleanEmail,
        tokenHash,
        role,
        invitedById: user.userId,
        expiresAt: new Date(Date.now() + WEEK),
      },
      select: { id: true },
    });

    const sendResult = await sendInvitationEmail({
      to: cleanEmail,
      inviterName: user.username,
      organizationName: organization.name,
      role,
      token,
    });

    if (!sendResult.success) {
      await prisma.organizationInvitation.delete({
        where: { id: invitation.id },
      });
      return { success: false, message: "Failed to send invitation email" };
    }

    return { success: true, data: null };
  } catch (error) {
    console.error("handleInviteMember:", error);
    return { success: false, message: "Internal server error" };
  }
}

export async function handleAcceptInvitation(
  token: string,
): Promise<ActionResult<null>> {
  try {
    const user = await getCurrentUser();
    if (!user) return { success: false, message: "Not authenticated" };

    const tokenHash = createHash("sha256").update(token).digest("hex");

    const invitation = await prisma.organizationInvitation.findUnique({
      where: { tokenHash },
    });

    if (
      !invitation ||
      invitation.status !== "PENDING" ||
      invitation.expiresAt < new Date() ||
      invitation.email !== user.email
    ) {
      return { success: false, message: "Invalid invitation" };
    }

    const result = await prisma.$transaction(async (tx) => {
      const updated = await tx.organizationInvitation.updateMany({
        where: { id: invitation.id, status: "PENDING" },
        data: { status: "ACCEPTED", acceptedAt: new Date() },
      });

      if (updated.count !== 1) {
        return { success: false as const, message: "Invitation already used" };
      }

      await tx.orgMember.create({
        data: {
          userId: user.userId,
          organizationId: invitation.organizationId,
          role: invitation.role,
        },
      });

      return { success: true as const };
    });

    if (!result.success) {
      return { success: false, message: result.message };
    }

    try {
      const recipientUserIds = await getRecipientUserIds(
        invitation.organizationId,
        user.userId,
      );
      await Notify({
        type: "INVITATION_ACCEPTED",
        organizationId: invitation.organizationId,
        recipientUserIds,
        title: "New organization member",
        message: `${user.username ?? user.email} joined the organization.`,
        href: `/organizations/${invitation.organizationId}/members`,
      });
    } catch (error) {
      console.error("Could not create invitation notification:", error);
    }

    return { success: true, data: null };
  } catch (error) {
    console.error("handleAcceptInvitation:", error);
    return { success: false, message: "Internal server error" };
  }
}

export async function handleRejectInvitation(
  token: string,
): Promise<ActionResult<null>> {
  try {
    const user = await getCurrentUser();
    if (!user) return { success: false, message: "Not authenticated" };

    const tokenHash = createHash("sha256").update(token).digest("hex");

    const invitation = await prisma.organizationInvitation.findUnique({
      where: { tokenHash },
    });

    if (
      !invitation ||
      invitation.status !== "PENDING" ||
      invitation.expiresAt < new Date() ||
      invitation.email !== user.email
    ) {
      return { success: false, message: "Invalid invitation" };
    }

    const result = await prisma.$transaction(async (tx) => {
      const updated = await tx.organizationInvitation.updateMany({
        where: { id: invitation.id, status: "PENDING" },
        data: { status: "REJECTED" },
      });

      if (updated.count !== 1) {
        return { success: false as const, message: "Invalid invitation" };
      }

      return { success: true as const };
    });

    if (!result.success) {
      return { success: false, message: result.message };
    }

    try {
      const recipientUserIds = await getRecipientUserIds(
        invitation.organizationId,
      );
      await Notify({
        type: "INVITATION_REJECTED",
        organizationId: invitation.organizationId,
        recipientUserIds,
        title: "Invitation declined",
        message: `${user.username ?? user.email} declined the organization invitation.`,
        href: `/organizations/${invitation.organizationId}/members`,
      });
    } catch (error) {
      console.error("Could not create invitation notification:", error);
    }

    return { success: true, data: null };
  } catch (error) {
    console.error("handleRejectInvitation:", error);
    return { success: false, message: "Internal server error" };
  }
}

export async function getInvitationPreview(
  token: string,
): Promise<ActionResult<InvitationPreview>> {
  try {
    const user = await getCurrentUser();
    if (!user) return { success: false, message: "Not authenticated" };

    const tokenHash = createHash("sha256").update(token).digest("hex");

    const invitation = await prisma.organizationInvitation.findUnique({
      where: { tokenHash },
      select: {
        id: true,
        email: true,
        role: true,
        status: true,
        expiresAt: true,
        organizationId: true,
        organization: { select: { name: true } },
      },
    });

    if (
      !invitation ||
      invitation.status !== "PENDING" ||
      invitation.expiresAt < new Date() ||
      invitation.email !== user.email
    ) {
      return {
        success: false,
        message: "This invitation is invalid or has expired.",
      };
    }

    return {
      success: true,
      data: {
        organizationId: invitation.organizationId,
        organizationName: invitation.organization.name,
        role: invitation.role,
        expiresAt: invitation.expiresAt,
      },
    };
  } catch (error) {
    console.error("getInvitationPreview:", error);
    return { success: false, message: "Internal server error" };
  }
}

export async function getOrganizationInvitations(
  organizationId: string,
): Promise<ActionResult<OrganizationInvitationItem[]>> {
  try {
    const access = await requireAdmin(organizationId);
    if (!access.success) return { success: false, message: access.message };

    const pendingInvitations = await prisma.organizationInvitation.findMany({
      where: {
        organizationId,
        status: "PENDING",
        expiresAt: { gt: new Date() },
      },
      select: {
        id: true,
        email: true,
        role: true,
        expiresAt: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return {
      success: true,
      data: pendingInvitations,
    };
  } catch (error) {
    console.error("getOrganizationInvitations:", error);
    return { success: false, message: "Internal server error" };
  }
}
