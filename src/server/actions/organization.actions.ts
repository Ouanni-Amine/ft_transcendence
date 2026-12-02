"use server";

import { prisma } from "@/lib/prisma";
import {
  inviteMemberSchema,
  organizationSchema,
} from "@/schemas/organization.schema";
import type { OrganizationInput } from "@/schemas/organization.schema";
import { getCurrentUserId } from "@/lib/auth";
import { requireAdmin } from "@/lib/permissions";
import type { OrganizationRole } from "@/generated/prisma/enums";

import {
  OrganizationSummary,
  MyOrganization,
  OrganizationInvitationItem,
  ActionResult,
  MembershipResult,
  GetMembersData,
} from "@/types/organization.types";
import { Notify } from "./notification.actions";

export async function handleCreateOrganization(
  input: OrganizationInput,
): Promise<ActionResult<OrganizationSummary>> {
  try {
    const userId = await getCurrentUserId();
    if (!userId) return { success: false, message: "Not authenticated" };

    const parsed = organizationSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, message: parsed.error.issues[0].message };
    }

    const organization = await prisma.$transaction(async (tx) => {
      const org = await tx.organization.create({
        data: {
          name: parsed.data.name,
          description: parsed.data.description || null,
        },
        select: { id: true, name: true, description: true },
      });

      await tx.orgMember.create({
        data: { userId, organizationId: org.id, role: "ADMIN" },
      });

      return org;
    });

    return {
      success: true,
      data: organization,
    };
  } catch (error) {
    console.error("handleCreateOrganization:", error);
    return { success: false, message: "Internal server error" };
  }
}

export async function handleUpdateOrganization(
  organizationId: string,
  input: OrganizationInput,
): Promise<ActionResult<OrganizationSummary>> {
  try {
    const access = await requireAdmin(organizationId);
    if (!access.success) return { success: false, message: access.message };

    const parsed = organizationSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, message: parsed.error.issues[0].message };
    }

    const organization = await prisma.organization.update({
      where: { id: organizationId },
      data: {
        name: parsed.data.name,
        description: parsed.data.description || null,
      },
      select: { id: true, name: true, description: true },
    });

    return {
      success: true,
      data: organization,
    };
  } catch (error) {
    console.error("handleUpdateOrganization:", error);
    return { success: false, message: "Internal server error" };
  }
}

export async function handleDeleteOrganization(
  organizationId: string,
): Promise<ActionResult<null>> {
  try {
    const access = await requireAdmin(organizationId);
    if (!access.success) return { success: false, message: access.message };

    await prisma.organization.delete({ where: { id: organizationId } });

    return { success: true, data: null };
  } catch (error) {
    console.error("handleDeleteOrganization:", error);
    return { success: false, message: "Internal server error" };
  }
}

export async function handleGetMyOrganizations(): Promise<
  ActionResult<MyOrganization[]>
> {
  try {
    const userId = await getCurrentUserId();
    if (!userId) return { success: false, message: "Not authenticated" };

    const memberships = await prisma.orgMember.findMany({
      where: { userId },
      select: {
        role: true,
        organization: {
          select: {
            id: true,
            name: true,
            description: true,
            _count: { select: { members: true, forms: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const organizations = memberships.map((m) => ({
      id: m.organization.id,
      name: m.organization.name,
      description: m.organization.description,
      role: m.role,
      memberCount: m.organization._count.members,
      formCount: m.organization._count.forms,
    }));

    return { success: true, data: organizations };
  } catch (error) {
    console.error("handleGetMyOrganizations:", error);
    return { success: false, message: "Internal server error" };
  }
}

async function getMembership(
  organizationId: string,
): Promise<MembershipResult> {
  const userId = await getCurrentUserId();
  if (!userId) return { success: false, message: "Not authenticated" };

  if (typeof organizationId !== "string" || !organizationId) {
    return { success: false, message: "Invalid organization" };
  }

  const membership = await prisma.orgMember.findUnique({
    where: { userId_organizationId: { userId, organizationId } },
    select: { role: true },
  });

  if (!membership) return { success: false, message: "Not allowed" };

  return { success: true, userId, role: membership.role };
}

export async function getMembers(
  organizationId: string,
): Promise<ActionResult<GetMembersData>> {
  try {
    const membership = await getMembership(organizationId);
    if (!membership.success)
      return { success: false, message: membership.message };

    const organization = await prisma.organization.findUnique({
      where: { id: organizationId },
      select: { id: true },
    });

    if (!organization) {
      return { success: false, message: "Organization not found" };
    }

    const members = await prisma.orgMember.findMany({
      where: { organizationId },
      select: {
        userId: true,
        role: true,
        createdAt: true,
        user: { select: { name: true, email: true } },
      },
      orderBy: { createdAt: "asc" },
    });

    return {
      success: true,
      data: {
        members,
        myRole: membership.role,
        myUserId: membership.userId,
      },
    };
  } catch (error) {
    console.error("getMembers:", error);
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

export async function handleAddMember(
  organizationId: string,
  email: string,
  role: OrganizationRole = "EDITOR",
): Promise<ActionResult<null>> {
  try {
    const access = await requireAdmin(organizationId);
    if (!access.success) return { success: false, message: access.message };

    const parsed = inviteMemberSchema.safeParse({ email });
    if (!parsed.success) {
      return { success: false, message: parsed.error.issues[0].message };
    }

    if (role !== "ADMIN" && role !== "EDITOR") {
      return { success: false, message: "Invalid role" };
    }

    const user = await prisma.user.findUnique({
      where: { email: parsed.data.email },
      select: { id: true },
    });
    if (!user) return { success: false, message: "No user with this email" };

    const existing = await prisma.orgMember.findUnique({
      where: { userId_organizationId: { userId: user.id, organizationId } },
      select: { role: true },
    });
    if (existing)
      return { success: false, message: "User is already a member" };

    await prisma.orgMember.create({
      data: { userId: user.id, organizationId, role },
    });

    return { success: true, data: null };
  } catch (error) {
    console.error("handleAddMember:", error);
    return { success: false, message: "Internal server error" };
  }
}

export async function handleRemoveMember(
  organizationId: string,
  memberUserId: string,
): Promise<ActionResult<null>> {
  try {
    const access = await requireAdmin(organizationId);
    if (!access.success) return { success: false, message: access.message };

    const target = await prisma.orgMember.findUnique({
      where: {
        userId_organizationId: { userId: memberUserId, organizationId },
      },
      select: { role: true },
    });
    if (!target) return { success: false, message: "Member not found" };

    if (target.role === "ADMIN") {
      const adminCount = await prisma.orgMember.count({
        where: { organizationId, role: "ADMIN" },
      });
      if (adminCount <= 1) {
        return { success: false, message: "Cannot remove the last admin" };
      }
    }

    await prisma.orgMember.delete({
      where: {
        userId_organizationId: { userId: memberUserId, organizationId },
      },
    });

    return { success: true, data: null };
  } catch (error) {
    console.error("handleRemoveMember:", error);
    return { success: false, message: "Internal server error" };
  }
}

export async function handleChangeMemberRole(
  organizationId: string,
  memberUserId: string,
  role: OrganizationRole,
): Promise<ActionResult<null>> {
  try {
    const access = await requireAdmin(organizationId);
    if (!access.success) return { success: false, message: access.message };

    if (role !== "ADMIN" && role !== "EDITOR") {
      return { success: false, message: "Invalid role" };
    }

    const target = await prisma.orgMember.findUnique({
      where: {
        userId_organizationId: { userId: memberUserId, organizationId },
      },
      select: {
        role: true,
        user: { select: { email: true } },
      },
    });
    if (!target) return { success: false, message: "Member not found" };

    if (target.role === "ADMIN" && role === "EDITOR") {
      const adminCount = await prisma.orgMember.count({
        where: { organizationId, role: "ADMIN" },
      });
      if (adminCount <= 1) {
        return { success: false, message: "Cannot demote the last admin" };
      }
    }

    await prisma.orgMember.update({
      where: {
        userId_organizationId: { userId: memberUserId, organizationId },
      },
      data: { role },
    });

      await Notify({
        type: "MEMBER_ROLE_CHANGED",
        organizationId,
        recipientUserIds: [memberUserId],
        title: "Your role was updated",
        message: `Your role is now ${role === "ADMIN" ? "Admin" : "Editor"}.`,
        href: `/organizations/${organizationId}/members`,
        email: {
          to: target.user.email,
          subject: "Your organization role was updated",
          html: `<p>Your role is now ${role === "ADMIN" ? "Admin" : "Editor"}.</p>`,
        },
      });

    return { success: true, data: null };
  } catch (error) {
    console.error("handleChangeMemberRole:", error);
    return { success: false, message: "Internal server error" };
  }
}
