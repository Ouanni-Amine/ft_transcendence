"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentType } from "react";
import {
  Activity,
  Bell,
  Building2,
  Check,
  ChevronDown,
  ChevronRight,
  Eye,
  FileText,
  FileUp,
  Inbox,
  LayoutDashboard,
  LineChart,
  Lock,
  LogOut,
  Moon,
  Plus,
  Settings,
  Settings2,
  Shield,
  SlidersHorizontal,
  SquarePen,
  Sun,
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
import type { AppShellProps, FormStatus, ShellOrganization } from "./types";
import { Button } from "../ui/button";
import { useTheme } from "next-themes";

type AppSidebarProps = Pick<
  AppShellProps,
  | "user"
  | "organizations"
  | "activeOrganization"
  | "activeForm"
  | "recentForms"
  | "unreadNotificationsCount"
  | "pendingFriendRequestsCount"
  | "onSwitchOrganization"
  | "onLogout"
> & {
  collapsed: boolean;
  mobileOpen: boolean;
  onMobileOpenChange: (open: boolean) => void;
  onOpenSearch?: () => void;
};

function initials(name: string) {
  return name
    .split("\s+")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function roleName(role: ShellOrganization["role"]) {
  return role === "ADMIN" ? "Admin" : "Editor";
}

function StatusDot({ status }: { status: FormStatus }) {
  if (status === "PUBLISHED") {
    return <span aria-hidden className="size-2 rounded-full bg-success" />;
  }
  if (status === "CLOSED") {
    return <span aria-hidden className="size-2 rounded-full bg-warning" />;
  }
  return (
    <span
      aria-hidden
      className="size-2 rounded-full border border-muted-foreground"
    />
  );
}

function CountBadge({ value = 0 }: { value?: number }) {
  if (value <= 0) return null;
  return (
    <span className="ml-auto inline-flex h-4 min-w-4 items-center justify-center rounded-sm bg-brand-subtle px-1 font-mono text-micro font-medium text-link">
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
        "group relative flex h-[30px] items-center gap-2.5 rounded-md px-2 text-dense text-foreground-secondary transition-colors duration-fast ease-snap",
        "hover:bg-sidebar-accent/70 hover:text-foreground",
        "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
        "data-[active=true]:bg-sidebar-accent data-[active=true]:font-medium data-[active=true]:text-foreground",
        collapsed && "justify-center px-0",
      )}
    >
      <Icon
        strokeWidth={1.75}
        className={cn(
          "size-[15px] shrink-0 text-muted-foreground transition-colors duration-fast ease-snap",
          "group-hover:text-foreground group-data-[active=true]:text-primary",
        )}
      />
      <span className={collapsed ? "hidden" : "truncate"}>{label}</span>
      {!collapsed && <CountBadge value={count} />}
    </Link>
  );
}

function SectionLabel({
  label,
  collapsed,
  actionHref,
  onNavigate,
}: {
  label: string;
  collapsed: boolean;
  actionHref?: string;
  actionTitle?: string;
  onNavigate?: () => void;
}) {
  if (collapsed) {
    return <div className="my-2.5 h-px w-full bg-border/50" />;
  }
  return (
    <div className="mt-5 mb-1 flex items-center justify-between px-2">
      <span className="text-micro font-medium text-muted-foreground/80">
        {label}
      </span>
      {actionHref && (
        <Link
          href={actionHref}
          onClick={onNavigate}
          className="rounded-sm p-0.5 text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground"
        >
          <Plus className="size-3" strokeWidth={1.75} />
        </Link>
      )}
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
  const {
    activeOrganization,
    organizations,
    activeForm,
    recentForms = [],
    user,
  } = props;

  const { resolvedTheme, setTheme } = useTheme();

  // Track which form is expanded in the "Your forms" tree
  const [expandedFormId, setExpandedFormId] = useState<string | null>(
    activeForm?.id ?? recentForms[0]?.id ?? null,
  );

  const mainLinks = [
    {
      label: "Dashboard",
      href: `/organizations/${activeOrganization.id}/dashboard`,
      icon: LayoutDashboard,
      active: pathname === "/dashboard",
    },
    {
      label: "Forms",
      href: `/organizations/${activeOrganization.id}/forms`,
      icon: FileText,
      active: pathname === "/forms" || pathname === "/forms/new",
    },
    {
      label: "Notifications",
      href: `/organizations/${activeOrganization.id}/notifications`,
      icon: Bell,
      active: pathname === "/notifications",
      count: props.unreadNotificationsCount,
    },
  ];

  const workspaceLinks = [
    {
      label: "Members",
      href: `/organizations/${activeOrganization.id}/members`,
      icon: Users,
      active: pathname === `/organizations/${activeOrganization.id}/members`,
    },
    {
      label: "Import form",
      href: `/organizations/${activeOrganization.id}/forms/import`,
      icon: FileUp,
      active: pathname === "/forms/import",
    },
  ];

  const formsList =
    activeForm && !recentForms.some((f) => f.id === activeForm.id)
      ? [activeForm, ...recentForms]
      : recentForms;

  return (
    <div className="flex h-full min-h-0 flex-col bg-background px-2.5 py-2.5 text-sidebar-foreground">
      {/* Top Workspace Header */}
      <div
        className={cn(
          "mb-3 flex h-control items-center justify-between gap-1",
          collapsed && "justify-center",
        )}
      >
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className={cn(
                "group hover:bg-sidebar-accent flex h-8 min-w-0 items-center gap-2 rounded-md px-1.5 text-left transition-colors duration-fast ease-snap",
                collapsed && "justify-center px-1",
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
                    className="size-3.5 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground"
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
            <DropdownMenuItem
              asChild
              className="h-control-sm rounded-md px-2 text-dense"
            >
              <Link
                href={`/organizations/${activeOrganization.id}/members`}
                onClick={onNavigate}
              >
                <Users
                  className="size-3.5 text-muted-foreground"
                  strokeWidth={1.75}
                />
                Members
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem
              asChild
              className="h-control-sm rounded-md px-2 text-dense"
            >
              <Link
                href={`/organizations/${activeOrganization.id}/settings`}
                onClick={onNavigate}
              >
                <Settings
                  className="size-3.5 text-muted-foreground"
                  strokeWidth={1.75}
                />
                Organization settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem
              asChild
              className="h-control-sm rounded-md px-2 text-dense"
            >
              <Link href="/organizations" onClick={onNavigate}>
                <Building2
                  className="size-3.5 text-muted-foreground"
                  strokeWidth={1.75}
                />
                All organizations
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator className="my-1 bg-border/60" />
            <DropdownMenuItem
              asChild
              className="h-control-sm rounded-md px-2 text-dense"
            >
              <Link href="/organizations/new" onClick={onNavigate}>
                <Plus
                  className="size-3.5 text-muted-foreground"
                  strokeWidth={1.75}
                />
                Create organization
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {!collapsed && (
          <div className="flex shrink-0 items-center gap-1">
            <Link
              href="/forms/new"
              onClick={onNavigate}
              aria-label="Create new form"
              className="flex size-7 items-center justify-center rounded-md border border-border/70 bg-secondary/60 text-foreground-secondary transition-colors duration-fast hover:border-border-strong hover:bg-sidebar-accent hover:text-foreground"
            >
              <SquarePen className="size-3.5" strokeWidth={1.75} />
            </Link>
          </div>
        )}
      </div>

      <nav
        aria-label="Primary navigation"
        className="min-h-0 flex-1 overflow-y-auto pr-0.5"
      >
        <ul className="space-y-0.5">
          {mainLinks.map((item) => (
            <li key={item.href}>
              <NavItem
                {...item}
                collapsed={collapsed}
                onNavigate={onNavigate}
              />
            </li>
          ))}
        </ul>

        <SectionLabel label="Workspace" collapsed={collapsed} />
        <ul className="space-y-0.5">
          {workspaceLinks.map((item) => (
            <li key={item.href}>
              <NavItem
                {...item}
                collapsed={collapsed}
                onNavigate={onNavigate}
              />
            </li>
          ))}
        </ul>

        {!collapsed && (
          <section aria-label="Your forms">
            <SectionLabel
              label="Your forms"
              collapsed={collapsed}
              actionHref="/forms/new"
              onNavigate={onNavigate}
            />
            {formsList.length === 0 ? (
              <Link
                href="/forms/new"
                onClick={onNavigate}
                className="flex h-[30px] items-center gap-2 rounded-md px-2 text-dense text-muted-foreground transition-colors hover:bg-sidebar-accent/70 hover:text-foreground"
              >
                <Plus className="size-3.5" strokeWidth={1.75} />
                <span>Create first form</span>
              </Link>
            ) : (
              <ul className="space-y-0.5">
                {formsList.map((form) => {
                  const isExpanded =
                    expandedFormId === form.id || activeForm?.id === form.id;
                  const subLinks = [
                    {
                      label: "Builder",
                      href: `/forms/${form.id}/edit`,
                      icon: SlidersHorizontal,
                    },
                    {
                      label: "Preview",
                      href: `/forms/${form.id}/preview`,
                      icon: Eye,
                    },
                    {
                      label: "Responses",
                      href: `/forms/${form.id}/responses`,
                      icon: Inbox,
                    },
                    {
                      label: "Analytics",
                      href: `/forms/${form.id}/analytics`,
                      icon: LineChart,
                    },
                    {
                      label: "Settings",
                      href: `/forms/${form.id}/settings`,
                      icon: Settings2,
                    },
                  ];

                  return (
                    <li key={form.id}>
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedFormId(isExpanded ? null : form.id)
                        }
                        className="group flex h-[30px] w-full items-center gap-2 rounded-md px-2 text-left text-dense text-foreground-secondary transition-colors duration-fast hover:bg-sidebar-accent/70 hover:text-foreground"
                      >
                        <StatusDot status={form.status} />
                        <span className="min-w-0 flex-1 truncate font-medium text-foreground/90">
                          {form.title}
                        </span>
                        <ChevronRight
                          className={cn(
                            "size-3 shrink-0 text-muted-foreground/70 transition-transform duration-fast",
                            isExpanded && "rotate-90",
                          )}
                          strokeWidth={1.75}
                        />
                      </button>

                      {isExpanded && (
                        <ul className="mt-0.5 ml-2.5 space-y-0.5 border-l border-border/60 pl-2">
                          {subLinks.map((sub) => {
                            const active =
                              pathname === sub.href ||
                              (sub.label === "Responses" &&
                                pathname.startsWith(`${sub.href}/`));
                            const SubIcon = sub.icon;
                            return (
                              <li key={sub.href}>
                                <Link
                                  href={sub.href}
                                  onClick={onNavigate}
                                  data-active={active}
                                  className={cn(
                                    "group flex h-7 items-center gap-2 rounded-md px-2 text-dense text-muted-foreground transition-colors duration-fast",
                                    "hover:bg-sidebar-accent/70 hover:text-foreground",
                                    "data-[active=true]:bg-sidebar-accent data-[active=true]:font-medium data-[active=true]:text-foreground",
                                  )}
                                >
                                  <SubIcon
                                    className="size-3.5 shrink-0 text-muted-foreground group-hover:text-foreground group-data-[active=true]:text-primary"
                                    strokeWidth={1.75}
                                  />
                                  <span className="truncate">{sub.label}</span>
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        )}
      </nav>

      <div className="mt-auto space-y-0.5 pt-2">
        <Button
          variant={"ghost"}
          onClick={() => setTheme(resolvedTheme === "light" ? "dark" : "light")}
        >
          {resolvedTheme === "dark" ? (
            <span className="flex fap-2 items-center">
              <Sun />{" "}
            </span>
          ) : (
            <span className="flex fap-2 items-center">
              <Moon />
            </span>
          )}
        </Button>
        <NavItem
          href="/status"
          label="System status"
          icon={Activity}
          active={pathname === "/status"}
          collapsed={collapsed}
          onNavigate={onNavigate}
        />
        <NavItem
          href="/settings/profile"
          label="Settings"
          icon={Settings}
          active={pathname.startsWith("/settings/")}
          collapsed={collapsed}
          onNavigate={onNavigate}
        />

        <div className="pt-1.5">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className={cn(
                  "group hover:bg-sidebar-accent flex h-9 w-full items-center gap-2 rounded-md px-1.5 text-left transition-colors duration-fast ease-snap",
                  collapsed && "justify-center px-0",
                )}
              >
                <Avatar className="size-5 shrink-0">
                  {user.avatarUrl && (
                    <AvatarImage src={user.avatarUrl} alt="" />
                  )}
                  <AvatarFallback className="bg-secondary font-mono text-[10px] font-medium text-foreground-secondary">
                    {initials(user.name)}
                  </AvatarFallback>
                </Avatar>
                <span
                  className={
                    collapsed
                      ? "hidden"
                      : "min-w-0 flex-1 truncate text-dense font-medium text-foreground-secondary transition-colors group-hover:text-foreground"
                  }
                >
                  {user.name}
                </span>
                {!collapsed && (
                  <span className="rounded-sm border border-border/70 bg-secondary/70 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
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
              <DropdownMenuItem
                asChild
                className="h-control-sm rounded-md px-2 text-dense"
              >
                <Link href="/settings/profile" onClick={onNavigate}>
                  <User
                    className="size-3.5 text-muted-foreground"
                    strokeWidth={1.75}
                  />
                  Profile
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem
                asChild
                className="h-control-sm rounded-md px-2 text-dense"
              >
                <Link href="/settings/security" onClick={onNavigate}>
                  <Shield
                    className="size-3.5 text-muted-foreground"
                    strokeWidth={1.75}
                  />
                  Security
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem
                asChild
                className="h-control-sm rounded-md px-2 text-dense"
              >
                <Link href="/settings/privacy" onClick={onNavigate}>
                  <Lock
                    className="size-3.5 text-muted-foreground"
                    strokeWidth={1.75}
                  />
                  Privacy
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem
                asChild
                className="h-control-sm rounded-md px-2 text-dense"
              >
                <Link href="/settings/notifications" onClick={onNavigate}>
                  <Bell
                    className="size-3.5 text-muted-foreground"
                    strokeWidth={1.75}
                  />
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
          "hidden h-svh flex-col bg-background transition-[width] duration-fast ease-snap md:flex",
          props.collapsed ? "w-sidebar-collapsed" : "w-sidebar",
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
          <SheetTitle className="hidden">Navigation</SheetTitle>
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
