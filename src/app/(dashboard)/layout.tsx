import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";

const fallbackOrganization = {
  id: "seed-analytics-org",
  name: "Transcendence Studio",
  slug: "transcendence-studio",
  role: "ADMIN" as const,
};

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

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <AppShell
      user={{
        id: "demo-user",
        name: "Ahmed Errami",
        email: "ahmed@transcendence.local",
      }}
      organizations={[fallbackOrganization]}
      activeOrganization={fallbackOrganization}
      unreadNotificationsCount={3}
      pendingFriendRequestsCount={2}
      recentForms={demoRecentForms}
    >
      {children}
    </AppShell>
  );
}