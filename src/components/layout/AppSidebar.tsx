"use client";

import { useState } from "react";
import Link from "next/link";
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
  Inbox,
  LayoutDashboard,
  LogOut,
  Moon,
  Plus,
  Settings,
  SlidersHorizontal,
  Sun,
  Users,
} from "lucide-react";
import { cn, initials } from "@/lib/utils";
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
import type {
  FormStatus,
  ShellActiveForm,
  ShellOrganization,
  ShellUser,
} from "./types";
import { Button } from "../ui/button";
import { useTheme } from "next-themes";
import { handleLogout } from "@/server/actions/auth.actions";

type AppSidebarProps = {
  user: ShellUser;
  organizations: ShellOrganization[];
  activeOrganization: ShellOrganization;
  activeForm?: ShellActiveForm | null;
  recentForms?: ShellActiveForm[];
  unreadNotificationsCount?: number;
  collapsed: boolean;
  mobileOpen: boolean;
  onMobileOpenChange: (open: boolean) => void;
};

function roleName(role: "ADMIN" | "EDITOR") {
  return role === "ADMIN" ? "Admin" : "Editor";
}

function StatusDot({ status }: { status: FormStatus }) {
  if (status === "PUBLISHED") {
    return <span className="size-2 rounded-full bg-success" />;
  }
  if (status === "CLOSED") {
    return <span className="size-2 rounded-full bg-warning" />;
  }
  return (
    <span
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
  count,
  collapsed,
  onNavigate,
}: {
  href: string;
  label: string;
  icon: ComponentType<{ className?: string; strokeWidth?: number }>;
  count?: number;
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={cn(
        "group relative flex h-[30px] items-center gap-2.5 rounded-md px-2 text-dense text-foreground-secondary",
        "hover:bg-sidebar-accent/70 hover:text-foreground",
        collapsed && "justify-center px-0",
      )}
    >
      <Icon
        strokeWidth={1.75}
        className={cn(
          "size-[15px] shrink-0 text-muted-foreground",
          "group-hover:text-foreground",
        )}
      />
      <span className={collapsed ? "hidden" : "truncate"}>{label}</span>
      {!collapsed && <CountBadge value={count} />}
    </Link>
  );
}

function SectionLabel({ label }: { label: string }) {
  return (
    <div className="mt-5 mb-1 flex items-center justify-between px-2">
      <span className="text-micro font-medium text-muted-foreground/80">
        {label}
      </span>
    </div>
  );
}

function SidebarContents({
  user,
  organizations,
  activeOrganization,
  activeForm,
  recentForms = [],
  unreadNotificationsCount,
  collapsed,
  onNavigate,
}: {
  user: ShellUser;
  organizations: ShellOrganization[];
  activeOrganization: ShellOrganization;
  activeForm?: ShellActiveForm | null;
  recentForms?: ShellActiveForm[];
  unreadNotificationsCount?: number;
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const { resolvedTheme, setTheme } = useTheme();

  const [expandedFormId, setExpandedFormId] = useState<string | null>(
    activeForm?.id ?? recentForms[0]?.id ?? null,
  );

  const dashboardHref = `/organizations/${activeOrganization.id}/dashboard`;
  const formsHref = `/organizations/${activeOrganization.id}/forms`;
  const notificationsHref = `/organizations/${activeOrganization.id}/notifications`;

  const mainLinks = [
    {
      label: "Dashboard",
      href: dashboardHref,
      icon: LayoutDashboard,
    },
    {
      label: "Forms",
      href: formsHref,
      icon: FileText,
    },
    {
      label: "Notifications",
      href: notificationsHref,
      icon: Bell,
      count: unreadNotificationsCount,
    },
    {
      label: "Members",
      href: `/organizations/${activeOrganization.id}/members`,
      icon: Users,
    },
  ];


  return (
    <div className="flex h-full min-h-0 flex-col bg-background px-2.5 py-2.5 text-sidebar-foreground">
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
                "group hover:bg-sidebar-accent flex h-8 min-w-0 items-center gap-2 rounded-md px-1.5 text-left ",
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
              {activeOrganization.name} · {roleName(activeOrganization.role)}
            </DropdownMenuLabel>
            {organizations.map((org) => (
              <DropdownMenuItem
                key={org.id}
                asChild
                className="flex h-control-sm items-center gap-2 rounded-md px-2 text-dense"
              >
                <Link
                  href={`/organizations/${org.id}/dashboard`}
                  onClick={onNavigate}
                >
                  <span className="flex size-4 shrink-0 items-center justify-center rounded-sm bg-secondary font-mono text-[10px] font-medium text-foreground">
                    {initials(org.name)}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{org.name}</span>
                  {org.id === activeOrganization.id && (
                    <Check className="size-3.5 text-primary" strokeWidth={1.75} />
                  )}
                </Link>
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator className="my-1 bg-border/60" />
            <DropdownMenuItem asChild className="h-control-sm rounded-md px-2 text-dense">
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
          <Button
            variant="ghost"
            onClick={() =>
              setTheme(resolvedTheme === "dark" ? "light" : "dark")
            }
          >
            <Sun className="hidden dark:block" />
            <Moon className="block dark:hidden" />
          </Button>
        )}
      </div>

      <nav className="min-h-0 flex-1 overflow-y-auto pr-0.5">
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

        {!collapsed && (
          <section>
            <SectionLabel label="Your forms" />
            {recentForms.length === 0 ? (
              <Link
                href={`/organizations/${activeOrganization.id}/forms`}
                onClick={onNavigate}
                className="flex h-[30px] items-center gap-2 rounded-md px-2 text-dense text-muted-foreground hover:bg-sidebar-accent/70 hover:text-foreground"
              >
                <Plus className="size-3.5" strokeWidth={1.75} />
                <span>Create first form</span>
              </Link>
            ) : (
              <ul className="space-y-0.5">
                {recentForms.map((form) => {
                  const isExpanded = expandedFormId === form.id;
                  const subLinks = [
                    {
                      label: "Builder",
                      href: `/organizations/${activeOrganization.id}/forms/${form.id}/edit`,
                      icon: SlidersHorizontal,
                    },
                    {
                      label: "Preview",
                      href: `/f/${form.id}?preview=1`,
                      icon: Eye,
                    },
                    {
                      label: "Responses",
                      href: `/organizations/${activeOrganization.id}/forms/${form.id}/submissions`,
                      icon: Inbox,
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
                          {form.title || "Untitled"}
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
                            return (
                              <li key={sub.href}>
                                <Link
                                  href={sub.href}
                                  onClick={onNavigate}
                                  className={cn(
                                    "group flex h-7 items-center gap-2 rounded-md px-2 text-dense text-muted-foreground",
                                    "hover:bg-sidebar-accent/70 hover:text-foreground"
                                  )}
                                >
                                  <sub.icon
                                    className="size-3.5 shrink-0 text-muted-foreground group-hover:text-foreground"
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
        <NavItem
          href="/status"
          label="System status"
          icon={Activity}
          collapsed={collapsed}
          onNavigate={onNavigate}
        />
        <NavItem
          href="/settings"
          label="Settings"
          icon={Settings}
          collapsed={collapsed}
          onNavigate={onNavigate}
        />

        <div className="pt-1.5">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className={cn(
                  "group hover:bg-sidebar-accent flex h-9 w-full items-center gap-2 rounded-md px-1.5 text-left ",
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
                variant="destructive"
                className="h-control-sm rounded-md px-2 text-dense text-danger-fg focus:bg-danger-subtle focus:text-danger-fg"
                onSelect={() => handleLogout()}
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
          user={props.user}
          organizations={props.organizations}
          activeOrganization={props.activeOrganization}
          activeForm={props.activeForm}
          recentForms={props.recentForms}
          unreadNotificationsCount={props.unreadNotificationsCount}
          collapsed={props.collapsed}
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
            user={props.user}
            organizations={props.organizations}
            activeOrganization={props.activeOrganization}
            activeForm={props.activeForm}
            recentForms={props.recentForms}
            unreadNotificationsCount={props.unreadNotificationsCount}
            collapsed={false}
            onNavigate={() => props.onMobileOpenChange(false)}
          />
        </SheetContent>
      </Sheet>
    </>
  );
}
