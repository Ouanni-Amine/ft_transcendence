"use server";

import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/prisma";
import { organizationSchema } from "@/schemas/organization.schema";
import type { OrganizationInput } from "@/schemas/organization.schema";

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

async function getCurrentUserId() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  if (!token) return null;

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET as string);

    if (typeof payload === "string" || typeof payload.userId !== "string")
      return null;

    return payload.userId;
  } catch {
    return null;
  }
}

async function requireAdmin(organizationId: string) {
  const userId = await getCurrentUserId();
  if (!userId) return { error: "Not authenticated" };

  const membership = await prisma.orgMember.findUnique({
    where: { userId_organizationId: { userId, organizationId } },
    select: { role: true },
  });

  if (!membership || membership.role !== "ADMIN") {
    return { error: "Not allowed" };
  }

  return { userId };
}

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
