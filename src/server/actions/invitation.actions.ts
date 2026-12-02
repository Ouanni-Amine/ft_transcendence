"use server";

import { requireAdmin } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { ActionResult } from "@/types/organization.types";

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
