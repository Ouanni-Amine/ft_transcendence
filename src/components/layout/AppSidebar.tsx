"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentType } from "react";
import {
  BarChart3,
  Bell,
  Building2,
  Check,
  ChevronDown,
  Eye,
  FileText,
  Inbox,
  LayoutDashboard,
  LineChart,
  Lock,
  LogOut,
  Plus,
  Settings,
  Settings2,
  Shield,
  SlidersHorizontal,
  SquarePen,
  User,
  UserCheck,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import type { AppShellProps, ShellOrganization } from "./types";

type AppSidebarProps = Pick<
  AppShellProps,
  | "user"
  | "organizations"
  | "activeOrganization"
  | "activeForm"
  | "unreadNotificationsCount"
  | "pendingFriendRequestsCount"
  | "onSwitchOrganization"
  | "onLogout"
> & {
  collapsed: boolean;
  mobileOpen: boolean;
  onMobileOpenChange: (open: boolean) => void;
  onOpenSearch: () => void;
};

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function roleName(role: ShellOrganization["role"]) {
  return role === "ADMIN" ? "Admin" : "Editor";
}

function CountBadge({ value = 0 }: { value?: number }) {
  if (value <= 0) return null;
  return (
    <span className="ml-auto inline-flex h-4 min-w-4 items-center justify-center rounded-sm bg-secondary px-1 font-mono text-micro font-medium tabular-nums text-muted-foreground">
      {value > 9 ? "9+" : value}
    </span>
  );
}

function NavItem({
  href,
  label,
  icon: Icon,
  active,
  count,
  collapsed,
  onNavigate,
}: {
  href: string;
  label: string;
  icon: ComponentType<{ className?: string; strokeWidth?: number }>;
  active: boolean;
  count?: number;
  collapsed: boolean;
  onNavigate: () => void;
}) {
  return (
    <Link
      href={href}
      title={collapsed ? label : undefined}
      aria-current={active ? "page" : undefined}
      data-active={active}
      onClick={onNavigate}
      className={cn(
        "group relative flex h-control-sm items-center gap-2 rounded-md px-2 text-dense text-foreground-secondary transition-colors duration-fast ease-snap",
        "hover:bg-sidebar-accent/70 hover:text-foreground",
        "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
        "data-[active=true]:bg-sidebar-accent data-[active=true]:font-medium data-[active=true]:text-foreground",
        collapsed && "justify-center px-0"
      )}
    >
      <Icon
        strokeWidth={1.75}
        className={cn(
          "size-3.5 shrink-0 text-muted-foreground transition-colors duration-fast ease-snap",
          "group-hover:text-foreground group-data-[active=true]:text-primary"
        )}
      />
      <span className={collapsed ? "sr-only" : "truncate"}>{label}</span>
      {!collapsed && <CountBadge value={count} />}
    </Link>
  );
}

function SectionHeader({
  label,
  collapsed,
}: {
  label: string;
  collapsed: boolean;
}) {
  if (collapsed) {
    return <div className="my-2 h-px w-full bg-border/40" />;
  }
  return (
    <div className="mt-4 mb-1 flex items-center px-2">
      <span className="text-micro font-medium text-muted-foreground/75">
        {label}
      </span>
    </div>
  );
}

function SidebarContents({
  props,
  collapsed,
  onNavigate,
}: {
  props: AppSidebarProps;
  collapsed: boolean;
  onNavigate: () => void;
}) {
  const pathname = usePathname();
  const { activeOrganization, organizations, activeForm, user } = props;

  const mainLinks = [
    {
      label: "Dashboard",
      href: "/dashboard",
      icon: LayoutDashboard,
      active: pathname === "/dashboard",
    },
    {
      label: "Forms",
      href: "/forms",
      icon: FileText,
      active:
        pathname === "/forms" ||
        pathname === "/forms/new" ||
        pathname === "/forms/import",
    },
    {
      label: "Analytics",
      href: "/analytics",
      icon: BarChart3,
      active: pathname === "/analytics",
    },
    {
      label: "Notifications",
      href: "/notifications",
      icon: Bell,
      active: pathname === "/notifications",
      count: props.unreadNotificationsCount,
    },
  ];

  const formLinks = activeForm
    ? [
        { label: "Builder", href: `/forms/${activeForm.id}/edit`, icon: SlidersHorizontal },
        { label: "Preview", href: `/forms/${activeForm.id}/preview`, icon: Eye },
        { label: "Responses", href: `/forms/${activeForm.id}/responses`, icon: Inbox },
        { label: "Analytics", href: `/forms/${activeForm.id}/analytics`, icon: LineChart },
        { label: "Settings", href: `/forms/${activeForm.id}/settings`, icon: Settings2 },
      ]
    : [];

  return (
    <div className="flex h-full min-h-0 flex-col bg-background px-2.5 py-2.5 text-sidebar-foreground">
      {/* Top Row: Linear-style Workspace Switcher + Quick Search & Create Icons */}
      <div
        className={cn(
          "mb-3 flex h-control items-center justify-between gap-1",
          collapsed && "justify-center"
        )}
      >
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="Switch organization"
              title={
                collapsed
                  ? `${activeOrganization.name} (${roleName(activeOrganization.role)})`
                  : undefined
              }
              className={cn(
                "group flex h-control-sm min-w-0 items-center gap-2 rounded-md px-1.5 text-left transition-colors duration-fast ease-snap",
                "hover:bg-sidebar-accent focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
                collapsed && "justify-center px-1"
              )}
            >
              <span className="flex size-5 shrink-0 items-center justify-center rounded-sm bg-primary font-mono text-[10px] font-semibold text-primary-foreground">
                {initials(activeOrganization.name)}
              </span>
              {!collapsed && (
                <>
                  <span className="truncate text-dense font-medium text-foreground">
                    {activeOrganization.name}
                  </span>
                  <ChevronDown
                    className="size-3 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground"
                    strokeWidth={1.75}
                  />
                </>
              )}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            sideOffset={6}
            className="w-60 rounded-lg border-border bg-popover p-1 shadow-popover"
          >
            <DropdownMenuLabel className="px-2 py-1 text-micro font-normal text-muted-foreground">
              Transcendence Forms · {roleName(activeOrganization.role)}
            </DropdownMenuLabel>
            {organizations.map((org) => (
              <DropdownMenuItem
                key={org.id}
                className="flex h-control-sm items-center gap-2 rounded-md px-2 text-dense"
                onSelect={() => {
                  void props.onSwitchOrganization?.(org.id);
                  onNavigate();
                }}
              >
                <span className="flex size-4 shrink-0 items-center justify-center rounded-sm bg-secondary font-mono text-[10px] font-medium text-foreground">
                  {initials(org.name)}
                </span>
                <span className="min-w-0 flex-1 truncate">{org.name}</span>
                {org.id === activeOrganization.id && (
                  <Check className="size-3.5 text-primary" strokeWidth={1.75} />
                )}
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator className="my-1 bg-border/60" />
            <DropdownMenuItem asChild className="h-control-sm rounded-md px-2 text-dense">
              <Link href={`/organizations/${activeOrganization.id}/members`} onClick={onNavigate}>
                <Users className="size-3.5 text-muted-foreground" strokeWidth={1.75} />
                Members
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild className="h-control-sm rounded-md px-2 text-dense">
              <Link href={`/organizations/${activeOrganization.id}/settings`} onClick={onNavigate}>
                <Settings className="size-3.5 text-muted-foreground" strokeWidth={1.75} />
                Organization settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild className="h-control-sm rounded-md px-2 text-dense">
              <Link href="/organizations" onClick={onNavigate}>
                <Building2 className="size-3.5 text-muted-foreground" strokeWidth={1.75} />
                All organizations
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator className="my-1 bg-border/60" />
            <DropdownMenuItem asChild className="h-control-sm rounded-md px-2 text-dense">
              <Link href="/organizations/new" onClick={onNavigate}>
                <Plus className="size-3.5 text-muted-foreground" strokeWidth={1.75} />
                Create organization
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Top-right quick actions (Search + New Form), matching Linear's top-left bar */}
        {!collapsed && (
          <div className="flex shrink-0 items-center gap-0.5">
            <Link
              href="/forms/new"
              onClick={onNavigate}
              aria-label="Create new form"
              title="New form"
              className="flex size-7 items-center justify-center rounded-md border border-border/70 bg-secondary/60 text-foreground-secondary transition-colors duration-fast hover:border-border-strong hover:bg-sidebar-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <SquarePen className="size-3.5" strokeWidth={1.75} />
            </Link>
          </div>
        )}
      </div>

      {/* Scrollable Navigation Body */}
      <nav aria-label="Primary navigation" className="min-h-0 flex-1 overflow-y-auto">
        <ul className="space-y-0.5">
          {mainLinks.map((item) => (
            <li key={item.href}>
              <NavItem {...item} collapsed={collapsed} onNavigate={onNavigate} />
            </li>
          ))}
        </ul>

        {/* Contextual Form Group */}
        {activeForm && (
          <section aria-label="Form navigation">
            <SectionHeader
              label={`Form · ${activeForm.title}`}
              collapsed={collapsed}
            />
            <ul className="space-y-0.5">
              {formLinks.map((item) => {
                const active =
                  pathname === item.href ||
                  (item.label === "Responses" && pathname.startsWith(`${item.href}/`));
                return (
                  <li key={item.href}>
                    <NavItem
                      {...item}
                      active={active}
                      collapsed={collapsed}
                      onNavigate={onNavigate}
                    />
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {/* Account / Secondary Group */}
        <SectionHeader label="Workspace" collapsed={collapsed} />
        <ul className="space-y-0.5">
          <li>
            <NavItem
              href="/friends"
              label="Friends"
              icon={UserCheck}
              active={pathname === "/friends"}
              count={props.pendingFriendRequestsCount}
              collapsed={collapsed}
              onNavigate={onNavigate}
            />
          </li>
          <li>
            <NavItem
              href="/settings/profile"
              label="Settings"
              icon={Settings}
              active={pathname.startsWith("/settings/")}
              collapsed={collapsed}
              onNavigate={onNavigate}
            />
          </li>
        </ul>
      </nav>

      {/* Bottom User Card (Clean, no harsh border-t) */}
      <div className="mt-auto pt-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              title={
                collapsed
                  ? `${user.name} (${roleName(activeOrganization.role)})`
                  : undefined
              }
              className={cn(
                "group flex h-8 w-full items-center gap-2 rounded-md px-1.5 text-left transition-colors duration-fast ease-snap",
                "hover:bg-sidebar-accent focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
                collapsed && "justify-center px-0"
              )}
            >
              <Avatar className="size-5 shrink-0">
                {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt="" />}
                <AvatarFallback className="bg-secondary font-mono text-[10px] font-medium text-foreground-secondary">
                  {initials(user.name)}
                </AvatarFallback>
              </Avatar>
              <span
                className={
                  collapsed
                    ? "sr-only"
                    : "min-w-0 flex-1 truncate text-dense text-foreground-secondary transition-colors group-hover:text-foreground"
                }
              >
                {user.name}
              </span>
              {!collapsed && (
                <span
                  title={`Role in ${activeOrganization.name}: ${roleName(activeOrganization.role)}`}
                  className="font-mono text-micro text-muted-foreground/75"
                >
                  {roleName(activeOrganization.role)}
                </span>
              )}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            side="top"
            sideOffset={6}
            className="w-56 rounded-lg border-border bg-popover p-1 shadow-popover"
          >
            <DropdownMenuLabel className="px-2 py-1.5">
              <span className="block truncate text-dense font-medium text-foreground">
                {user.name}
              </span>
              <span className="block truncate text-micro font-normal text-muted-foreground">
                {user.email}
              </span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="my-1 bg-border/60" />
            <DropdownMenuItem asChild className="h-control-sm rounded-md px-2 text-dense">
              <Link href="/settings/profile" onClick={onNavigate}>
                <User className="size-3.5 text-muted-foreground" strokeWidth={1.75} />
                Profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild className="h-control-sm rounded-md px-2 text-dense">
              <Link href="/settings/security" onClick={onNavigate}>
                <Shield className="size-3.5 text-muted-foreground" strokeWidth={1.75} />
                Security
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild className="h-control-sm rounded-md px-2 text-dense">
              <Link href="/settings/privacy" onClick={onNavigate}>
                <Lock className="size-3.5 text-muted-foreground" strokeWidth={1.75} />
                Privacy
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild className="h-control-sm rounded-md px-2 text-dense">
              <Link href="/settings/notifications" onClick={onNavigate}>
                <Bell className="size-3.5 text-muted-foreground" strokeWidth={1.75} />
                Notifications
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator className="my-1 bg-border/60" />
            <DropdownMenuItem
              variant="destructive"
              className="h-control-sm rounded-md px-2 text-dense text-danger-fg focus:bg-danger-subtle focus:text-danger-fg"
              onSelect={() => void props.onLogout?.()}
            >
              <LogOut className="size-3.5" strokeWidth={1.75} />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}

export function AppSidebar(props: AppSidebarProps) {
  const closeMobile = () => props.onMobileOpenChange(false);

  return (
    <>
      <aside
        data-collapsed={props.collapsed}
        className={cn(
          "hidden h-svh shrink-0 flex-col bg-background transition-[width] duration-fast ease-snap md:flex",
          props.collapsed ? "w-sidebar-collapsed" : "w-sidebar"
        )}
      >
        <SidebarContents
          props={props}
          collapsed={props.collapsed}
          onNavigate={() => undefined}
        />
      </aside>

      <Sheet open={props.mobileOpen} onOpenChange={props.onMobileOpenChange}>
        <SheetContent
          side="left"
          showCloseButton={false}
          className="w-sidebar max-w-[calc(100%-3rem)] border-r border-border bg-background p-0 text-sidebar-foreground"
        >
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SidebarContents
            props={props}
            collapsed={false}
            onNavigate={closeMobile}
          />
        </SheetContent>
      </Sheet>
    </>
  );
}