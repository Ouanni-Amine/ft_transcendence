import { CheckCheck } from "lucide-react";

import PageHeader from "@/components/organization/page-header";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId, isOrganizationMember } from "@/lib/auth";
import { formatSubmittedAt } from "@/components/analytics/DashboardActivityTables";
import Link from "next/link";
import {
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from "@/server/actions/notification.actions";
import { redirect } from "next/navigation";


export default async function NotificationsPage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
    const { organizationId } = await params;

    const userId = await getCurrentUserId();
    if (!userId) redirect("/login");

    const isMember = await isOrganizationMember(userId, organizationId);
    if (!isMember) redirect("/organizations");

    const notifications = await prisma.notification.findMany({
        where: { userId, organizationId },
        orderBy: { createdAt: "desc" },
    });
    const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="space-y-8 pb-10">
      <PageHeader
        title="Notifications"
        description="Keep track of activity in your workspace."
        action={
          <form action={markAllNotificationsAsRead}>
            <input type="hidden" name="organizationId" value={organizationId} />
            <Button
              type="submit"
              size="sm"
              variant="ghost"
              disabled={unreadCount === 0}
              className="h-8 px-2.5 text-xs text-muted-foreground hover:text-foreground"
            >
              <CheckCheck className="mr-1.5 size-3.5" strokeWidth={1.75} />
              Mark all as read
            </Button>
          </form>
        }
      />

      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-0.5">
          <div className="flex items-center gap-2">
            <h2
              id="notifications-heading"
              className="text-sm font-medium tracking-tight text-foreground"
            >
              Inbox
            </h2>
            {unreadCount > 0 && (
              <span className="font-mono text-[11px] text-muted-foreground">
                {unreadCount}
              </span>
            )}
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-border/50 bg-card/20">
          {notifications.length === 0 ? (
            <p className="px-4 py-14 text-center text-xs text-muted-foreground">
              You&apos;re all caught up.
            </p>
          ) : (
            <ul className="divide-y divide-border/40" role="list">
              {notifications.map((notification) => {
                return (
                  <li
                    key={notification.id}
                    className="group flex items-center gap-3.5 px-4 py-3 hover:bg-secondary/20"
                  >
                    <span
                      className={cn(
                        "size-1.5 shrink-0 rounded-full",
                        notification.isRead ? "bg-transparent" : "bg-primary",
                      )}
                    />
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-2">
                      {notification.href ? (
                        <Link href={notification.href}>
                            {notification.title}
                        </Link>
                        ) : (
                        <p className={cn(
                          "shrink-0 truncate text-sm tracking-tight",
                          notification.isRead
                            ? "font-normal text-muted-foreground"
                            : "font-medium text-foreground",
                        )}>{notification.title}</p>
                        )}
                      <p className="truncate text-xs text-muted-foreground/75">
                        {notification.message}
                      </p>
                    </div>
                    <time className="shrink-0 font-mono text-[11px] text-muted-foreground/60 ">
                      {formatSubmittedAt(notification.createdAt)}
                    </time>
                    {!notification.isRead && (
                      <form action={markNotificationAsRead}>
                        <input
                          type="hidden"
                          name="notificationId"
                          value={notification.id}
                        />
                        <input
                          type="hidden"
                          name="organizationId"
                          value={organizationId}
                        />
                        <Button type="submit" size="sm" variant="ghost">
                          Mark as read
                        </Button>
                      </form>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
