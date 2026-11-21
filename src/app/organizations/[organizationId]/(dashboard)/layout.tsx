import { type ReactNode } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { getCurrentUser } from "@/_temp_utils_/auth";
import { handleGetMyOrganizations } from "@/server/actions/organization.actions";


const demoRecentForms = [
  {
    id: "event-registration",
    title: "Event Registration",
    slug: "event-registration",
    status: "PUBLISHED" as const,
  },
  {
    id: "product-feedback",
    title: "Product Feedback Survey",
    slug: "product-feedback",
    status: "DRAFT" as const,
  },
  {
    id: "bug-report",
    title: "Engineering Bug Report",
    slug: "bug-report",
    status: "CLOSED" as const,
  },
];


export default async function DashboardLayout({
  params,
  children,
}: {
  params: Promise<{ organizationId: string }>;
  children: ReactNode;
}) {
  const { organizationId } = await params;

  const user = await getCurrentUser();
  const organizationsResult = await handleGetMyOrganizations();

  if (!user) {
    redirect("/login");
  }

  if (!organizationsResult.success) {
    redirect("/organizations");
  }

  const organizations = organizationsResult.data.map((organization) => ({
    id: organization.id,
    name: organization.name,
    role: organization.role,
  }));

  const activeOrganization = organizations.find(
    (organization) => organization.id === organizationId,
  );

  if (!activeOrganization) {
    redirect("/organizations");
  }

  return (
    <AppShell
      user={{
        id: user.userId,
        name: user.username ?? user.email.split("@")[0],
        email: user.email,
      }}
      organizations={organizations}
      activeOrganization={activeOrganization}
      unreadNotificationsCount={3}
      pendingFriendRequestsCount={2}
      recentForms={demoRecentForms}
    >
      {children}
    </AppShell>
  );
}
