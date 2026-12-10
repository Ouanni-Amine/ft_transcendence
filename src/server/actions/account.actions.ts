"use server";

import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { sendAccountDeletedEmail, sendDataExportEmail } from "@/lib/email";
import type { ActionResult } from "@/types/organization.types";
import {
  deleteAccountSchema,
  UpdateNameInput,
  updateNameSchema,
} from "@/schemas/account.schema";
import { getCurrentUser, getCurrentUserId } from "@/lib/auth";

export async function handleExportMyData(): Promise<ActionResult<string>> {
  try {
    const userId = await getCurrentUserId();
    if (!userId) return { success: false, message: "Not authenticated" };

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        name: true,
        email: true,
        createdAt: true,
        memberships: {
          select: { role: true, organization: { select: { name: true } } },
        },
        forms: {
          select: { title: true, status: true, createdAt: true },
        },
        notifications: {
          select: { title: true, message: true, createdAt: true },
        },
      },
    });

    if (!user) return { success: false, message: "User not found" };

    await sendDataExportEmail(user.email);

    return { success: true, data: JSON.stringify(user, null, 2) };
  } catch (error) {
    console.error("handleExportMyData:", error);
    return { success: false, message: "Internal server error" };
  }
}

export async function handleGetAccount(): Promise<
  ActionResult<{ name: string; email: string }>
> {
  try {
    const userId = await getCurrentUserId();
    if (!userId) return { success: false, message: "Not authenticated" };

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { name: true, email: true },
    });

    if (!user) return { success: false, message: "User not found" };

    return { success: true, data: user };
  } catch (error) {
    console.error("handleGetAccount:", error);
    return { success: false, message: "Internal server error" };
  }
}

export async function handleUpdateName(
  input: UpdateNameInput,
): Promise<ActionResult<{ name: string }>> {
  try {
    const userId = await getCurrentUserId();
    if (!userId) return { success: false, message: "Not authenticated" };

    const parsed = updateNameSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, message: parsed.error.issues[0].message };
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: { name: parsed.data.name },
      select: { name: true },
    });

    return { success: true, data: { name: user.name } };
  } catch (error) {
    console.error("handleUpdateName:", error);
    return { success: false, message: "Internal server error" };
  }
}

export async function handleDeleteAccount(
  confirmationEmail: string,
): Promise<ActionResult<null>> {
  try {
    const user = await getCurrentUser();
    if (!user) return { success: false, message: "Not authenticated" };

    const parsed = deleteAccountSchema.safeParse({ confirmationEmail });
    if (!parsed.success) {
      return { success: false, message: parsed.error.issues[0].message };
    }

    if (user.email !== parsed.data.confirmationEmail)
      return { success: false, message: "Email confirmation does not match" };

    const userId = user.userId;
    const myAdminOrgs = await prisma.orgMember.findMany({
      where: { userId, role: "ADMIN" },
      select: { organizationId: true },
    });

    for (const org of myAdminOrgs) {
      const adminCount = await prisma.orgMember.count({
        where: { organizationId: org.organizationId, role: "ADMIN" },
      });
      const memberCount = await prisma.orgMember.count({
        where: { organizationId: org.organizationId },
      });

      if (adminCount === 1 && memberCount > 1) {
        return {
          success: false,
          message: "You are the last admin of an organization. Make another member admin first.",
        };
      }
    }
    await prisma.$transaction(
      async (tx) => {
        const adminMemberships = await tx.orgMember.findMany({
          where: { userId, role: "ADMIN" },
          select: { organizationId: true },
        });

        const adminOrgIds = adminMemberships.map((m) => m.organizationId);

        if (adminOrgIds.length > 0) {
          const orgs = await tx.organization.findMany({
            where: { id: { in: adminOrgIds } },
            select: {
              id: true,
              members: {
                where: { role: "ADMIN" },
                select: { userId: true },
              },
            },
          });

          const soleAdminOrgIds = orgs
            .filter((org) => org.members.length === 1)
            .map((org) => org.id);

          if (soleAdminOrgIds.length > 0) {
            await tx.organization.deleteMany({
              where: { id: { in: soleAdminOrgIds } },
            });
          }
        }
        await tx.organizationInvitation.deleteMany({
          where: { email: user.email },
        });

        await tx.user.delete({
          where: { id: userId },
        });
      },
      { timeout: 20000 },
    );

    const cookieStore = await cookies();
    cookieStore.delete("token");
    await sendAccountDeletedEmail(user.email);
  } catch (error) {
    console.error("handleDeleteAccount:", error);
    return { success: false, message: "Internal server error" };
  }

  redirect("/login");
}
