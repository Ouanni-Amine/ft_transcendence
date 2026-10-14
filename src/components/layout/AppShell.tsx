"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { AppSidebar } from "./AppSidebar";
import { AppTopbar } from "./AppTopbar";
// import { GlobalSearchDialog } from "./GlobalSearchDialog";
import type { AppShellProps } from "./types";

export function AppShell({ fullWidth = false, children, ...props }: AppShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  function toggleNavigation() {
    if (window.matchMedia("(max-width: 767px)").matches) {
      setMobileOpen((open) => !open);
    } else {
      setCollapsed((value) => !value);
    }
  }

  return (
    <div className="flex h-svh w-full overflow-hidden bg-background text-foreground antialiased select-none">
      <AppSidebar
        {...props}
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onMobileOpenChange={setMobileOpen}
        onOpenSearch={() => setSearchOpen(true)}
      />

      {/* Linear-style inset main panel */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-background md:my-1.5 md:mr-1.5 md:rounded-lg md:border md:border-border/70">
        <AppTopbar
          {...props}
          onToggleNavigation={toggleNavigation}
          onOpenSearch={() => setSearchOpen(true)}
        />
        <main className="flex-1 overflow-y-auto select-text">
          <div
            className={cn(
              "w-full px-5 py-6 md:px-8",
              !fullWidth && "mx-auto max-w-content"
            )}
          >
            {children}
          </div>
        </main>
      </div>

      {/* <GlobalSearchDialog
        open={searchOpen}
        onOpenChange={setSearchOpen}
        organizations={props.organizations}
        activeOrganization={props.activeOrganization}
        recentForms={props.recentForms}
        onSwitchOrganization={props.onSwitchOrganization}
      /> */}
    </div>
  );
}