import { getCurrentUserId } from "./auth";
import { prisma } from "@/lib/prisma";

export async function requireAdmin(organizationId: string) {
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
