"use client";

import { Suspense, useState } from "react";
import { cn } from "@/lib/utils";
import { AppSidebar } from "./AppSidebar";
import { AppTopbar } from "./AppTopbar";
import type { AppShellProps } from "./types";
import { FormProvider } from "@/contexts/FormActionsContext";

export function AppShell({
  fullWidth = false,
  children,
  ...props
}: AppShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  function toggleNavigation() {
    if (window.matchMedia("(max-width: 767px)").matches) {
      setMobileOpen((open) => !open);
    } else {
      setCollapsed((value) => !value);
    }
  }

  return (
    <FormProvider>
    <div className="flex h-svh w-full  overflow-hidden text-foreground">
      <Suspense fallback={<aside className="hidden w-sidebar md:block" />}>
        <AppSidebar
          {...props}
          collapsed={collapsed}
          mobileOpen={mobileOpen}
          onMobileOpenChange={setMobileOpen}
        />
      </Suspense>

      <div className="flex flex-1 flex-col overflow-hidden bg-background border-l">
        <Suspense fallback={<header className="h-10" />}>
            <AppTopbar {...props} onToggleNavigation={toggleNavigation} />
        </Suspense>
        <main className="flex-1 overflow-y-auto select-text">
          <div
            className={cn(
              "w-full px-5 py-6 md:px-8",
              !fullWidth &&
                "mx-auto max-w-content has-[[data-full-width]]:max-w-none",
            )}
          >
            {children}
          </div>
        </main>
      </div>
    </div>
    </FormProvider>
  );
}
