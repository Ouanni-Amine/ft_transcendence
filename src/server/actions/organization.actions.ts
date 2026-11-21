"use server";

import { prisma } from "@/lib/prisma";
import { organizationSchema } from "@/schemas/organization.schema";
import type { OrganizationInput } from "@/schemas/organization.schema";
import { getCurrentUserId } from "@/lib/auth";
import { requireAdmin } from "@/lib/permissions";
import {
  ActionResult,
  MembershipResult,
  GetMembersData,
} from "@/types/organization.types";

import { OrganizationInvitationItem } from "@/types/organization.types";

type OrganizationRole = "ADMIN" | "EDITOR";

type MyOrganization = {
  id: string;
  name: string;
  description: string | null;
  role: OrganizationRole;
  memberCount: number;
  formCount: number;
};

export type GetMyOrganizationsResult =
  | { success: true; data: MyOrganization[] }
  | { success: false; message: string };

export async function handleCreateOrganization(input: OrganizationInput) {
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
      message: "Organization created",
    };
  } catch (error: any) {
    console.error("handleCreateOrganization:", error);
    return { success: false, message: "Internal server error" };
  }
}

export async function handleUpdateOrganization(
  organizationId: string,
  input: OrganizationInput,
) {
  try {
    const check = await requireAdmin(organizationId);
    if ("error" in check)
      return { success: false, message: check.error ?? "Unauthorized" };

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
      message: "Organization updated",
    };
  } catch (error: any) {
    if (error?.code === "P2025") {
      return { success: false, message: "Organization not found" };
    }
    console.error("handleUpdateOrganization:", error);
    return { success: false, message: "Internal server error" };
  }
}

export async function handleDeleteOrganization(organizationId: string) {
  try {
    const check = await requireAdmin(organizationId);
    if ("error" in check)
      return { success: false, message: check.error ?? "Unauthorized" };

    await prisma.organization.delete({ where: { id: organizationId } });

    return { success: true, message: "Organization deleted" };
  } catch (error: any) {
    if (error?.code === "P2025") {
      return { success: false, message: "Organization not found" };
    }
    console.error("handleDeleteOrganization:", error);
    return { success: false, message: "Internal server error" };
  }
}

export async function handleGetMyOrganizations(): Promise<GetMyOrganizationsResult> {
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

    const organizations: MyOrganization[] = memberships.map((m) => ({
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
    const membership = await getMembership(organizationId);
    if (!membership.success) {
      return { success: false, message: membership.message };
    }

    const pendingInvitations = await prisma.organizationInvitation.findMany({
      where: {
        organizationId,
        status: "PENDING",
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
