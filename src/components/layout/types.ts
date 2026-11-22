import type { ReactNode } from "react";

export type OrganizationRole = "ADMIN" | "EDITOR";
export type FormStatus = "DRAFT" | "PUBLISHED" | "CLOSED";

export interface ShellOrganization {
  id: string;
  name: string;
  role: OrganizationRole;
}

export interface ShellUser {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string | null;
}

export interface ShellActiveForm {
  id: string;
  title: string;
  slug: string;
  status: FormStatus;
}

export interface AppShellProps {
  user: ShellUser;
  organizations: ShellOrganization[];
  activeOrganization: ShellOrganization;
  activeForm?: ShellActiveForm | null;
  unreadNotificationsCount?: number;
  pendingFriendRequestsCount?: number;
  recentForms?: Pick<ShellActiveForm, "id" | "slug" | "status" | "title">[];
  onSwitchOrganization?: (orgId: string) => void | Promise<void>;
  onLogout?: () => Promise<{success: boolean, message: string }>;
  fullWidth?: boolean;
  children: ReactNode;
}
