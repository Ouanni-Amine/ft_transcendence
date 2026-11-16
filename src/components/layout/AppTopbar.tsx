"use client";

import Link from "next/link";
import { useTheme } from "next-themes";
import { usePathname } from "next/navigation";
import { ChevronRight, Menu, Moon, PanelLeft, Sun } from "lucide-react";
import { FormStatusBadge } from "./FormStatusBadge";
import type { AppShellProps } from "./types";
import TopBarFormActions from "../forms/edit-form/TopBarFormActions";

type AppTopbarProps = Pick<AppShellProps, "activeOrganization" | "activeForm"> & {
  onToggleNavigation: () => void;
};

interface Crumb {
  label: string;
  href?: string;
  isForm?: boolean;
}

function humanize(segment: string) {
  return segment
    .replaceAll("-", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function AppTopbar({
  activeOrganization,
  activeForm,
  onToggleNavigation,
}: AppTopbarProps) {
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const segments = pathname.split("/").filter(Boolean);
  const crumbs: Crumb[] = [];

  if (segments[0] === "forms") {
    crumbs.push({ label: "Forms", href: "/forms" });
    if (segments[1] && !["new", "import"].includes(segments[1])) {
      crumbs.push({
        label: activeForm?.title ?? "Form",
        href: `/forms/${segments[1]}/edit`,
        isForm: Boolean(activeForm),
      });
      if (segments[2]) {
        crumbs.push({
          label: humanize(segments[2] === "edit" ? "Builder" : segments[2]),
          href: segments[3] ? `/forms/${segments[1]}/${segments[2]}` : undefined,
        });
      }
      if (segments[2] === "responses" && segments[3]) {
        crumbs.push({ label: `#${segments[3].slice(0, 8)}` });
      }
    } else if (segments[1]) {
      crumbs.push({ label: humanize(segments[1]) });
    }
  } else if (segments[0] === "organizations") {
    crumbs.push({ label: "Organizations", href: "/organizations" });
    if (segments[1] === "new") {
      crumbs.push({ label: "New" });
    } else if (segments[1]) {
      crumbs.push({ label: activeOrganization.name });
    }
    if (segments[2]) {
      crumbs.push({ label: humanize(segments[2]) });
    }
  } else if (segments[0] === "settings") {
    crumbs.push({ label: "Settings", href: "/settings/profile" });
    if (segments[1]) {
      crumbs.push({ label: humanize(segments[1]) });
    }
  } else {
    crumbs.push({ label: segments[0] ? humanize(segments[0]) : "Dashboard" });
  }

  return (
    <header className="flex h-10 shrink-0 items-center justify-between gap-4 bg-background p-4">
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <button
          type="button"
          aria-label="Toggle navigation"
          onClick={onToggleNavigation}
          className="flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors duration-fast hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        >
          <PanelLeft className="size-3.5 hidden md:block" strokeWidth={1.75} />
          <Menu  className="size-3.5 md:hidden" strokeWidth={1.75} />
        </button>

        <nav aria-label="Breadcrumb" className="min-w-0 flex-1 overflow-hidden hidden md:block">
          <ol className="flex min-w-0 items-center gap-1.5 text-dense text-muted-foreground">
            {crumbs.map((crumb, index) => {
              const isLast = index === crumbs.length - 1;
              return (
                <li
                  key={`${crumb.label}-${index}`}
                  className="flex min-w-0 items-center gap-1.5"
                >
                  {index > 0 && (
                    <ChevronRight
                      aria-hidden
                      className="size-3 shrink-0 text-muted-foreground/50"
                      strokeWidth={1.75}
                    />
                  )}
                  {crumb.href && !isLast ? (
                    <Link
                      href={crumb.href}
                      className="truncate transition-colors duration-fast hover:text-foreground"
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <span
                      aria-current={isLast ? "page" : undefined}
                      className={
                        isLast
                          ? "truncate font-medium text-foreground"
                          : "truncate"
                      }
                    >
                      {crumb.label}
                    </span>
                  )}
                  {crumb.isForm && activeForm && (
                    <FormStatusBadge status={activeForm.status} />
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
      </div>

      {/* Right: Subtle Command Palette Trigger + Theme Toggle */}
      <div className="flex shrink-0 items-center gap-1">
          
         <TopBarFormActions /> 

        {/* <button
          type="button"
          aria-label="Toggle theme"
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
          className="relative flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors duration-fast hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        >
          <Sun
            aria-hidden
            className="size-3.5 scale-100 rotate-0 transition-transform duration-fast dark:scale-0 dark:-rotate-90"
            strokeWidth={1.75}
          />
          <Moon
            aria-hidden
            className="absolute size-3.5 scale-0 rotate-90 transition-transform duration-fast dark:scale-100 dark:rotate-0"
            strokeWidth={1.75}
          />
        </button> */}

      
      </div>
    </header>
  );
}