import "server-only"

import type { NotificationType } from "@/generated/prisma/enums";
import { revalidatePath } from "next/cache";
import { getCurrentUserId, isOrganizationMember } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/resend";

export async function markNotificationAsRead(formData: FormData) {
  const notificationId = formData.get("notificationId");
  const organizationId = formData.get("organizationId");
  const userId = await getCurrentUserId();

  if (
    typeof notificationId !== "string" ||
    typeof organizationId !== "string" ||
    !userId
  ) {
    return;
  }

  const isMember = await isOrganizationMember(userId, organizationId);

  if (!isMember) {
    return;
  }

  await prisma.notification.updateMany({
    where: {
      id: notificationId,
      userId,
      organizationId,
      isRead: false,
    },
    data: { isRead: true },
  });

  revalidatePath(`/organizations/${organizationId}/notifications`);
}

export async function markAllNotificationsAsRead(formData: FormData) {
  const organizationId = formData.get("organizationId");
  const userId = await getCurrentUserId();

  if (typeof organizationId !== "string" || !userId) {
    return;
  }

  const isMember = await isOrganizationMember(userId, organizationId);

  if (!isMember) {
    return;
  }

  await prisma.notification.updateMany({
    where: { userId, organizationId, isRead: false },
    data: { isRead: true },
  });

  revalidatePath(`/organizations/${organizationId}/notifications`);
}

export type NotifyInput = {
  type: NotificationType;
  recipientUserIds?: string[];
  organizationId: string;
  title: string;
  message: string;
  href?: string;
  email?: {
    to: string;
    subject: string;
    html: string;
  };
};

export async function getRecipientUserIds(
  organizationId: string,
  except?: string,
) {
  const recipientUserIds = await prisma.orgMember.findMany({
      where: {organizationId},
      select: {userId: true}
    })

  return recipientUserIds
        .filter((recipientId) => recipientId.userId !== except)
        .map((recipientId) => recipientId.userId)
}

export async function Notify(input: NotifyInput)
{
  let count = 0;

  if (input.recipientUserIds && input.recipientUserIds.length > 0) {
    const result = await prisma.notification.createMany({
      data: input.recipientUserIds.map((userId) => ({
        userId,
        organizationId: input.organizationId,
        type: input.type,
        title: input.title,
        message: input.message,
        href: input.href,
      })),
    });

    count = result.count;
  }

  if (input.email) {
    try {
      await sendEmail(input.email);
    } catch (error) {
      console.error("Could not send notification email:", error);
    }
  }

  return { count };
}
