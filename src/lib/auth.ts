import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { prisma } from "./prisma";

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  if (!token) return null;

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET as string);

    if (typeof payload === "string" || typeof payload.userId !== "string")
      return null;

    const dbUser = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, name: true, email: true },
    });

    if (!dbUser) return null;

    return {
      userId: dbUser.id,
      username: dbUser.name,
      email: dbUser.email,
    };
  } catch {
    return null;
  }
}

export async function getCurrentUserId() {
  const user = await getCurrentUser();
  if (!user) return null;
  return user.userId;
}

export async function isOrganizationMember(
  userId: string,
  organizationId: string,
) {
  const membership = await prisma.orgMember.findFirst({
    where: { userId, organizationId },
    select: { id: true },
  });

  return membership !== null;
}
