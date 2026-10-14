import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";

const fallbackOrganization = {
  id: "demo-organization",
  name: "Transcendence Studio",
  slug: "transcendence-studio",
  role: "ADMIN" as const,
};

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <AppShell
      user={{
        id: "demo-user",
        name: "Demo user",
        email: "demo@transcendence.local",
      }}
      organizations={[fallbackOrganization]}
      activeOrganization={fallbackOrganization}
      unreadNotificationsCount={0}
      pendingFriendRequestsCount={0}
      recentForms={[]}
    >
      {children}
    </AppShell>
  );
}
