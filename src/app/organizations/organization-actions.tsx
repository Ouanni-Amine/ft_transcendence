"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  handleUpdateOrganization,
  handleDeleteOrganization,
} from "@/server/actions/organization.actions";

type OrganizationActionsProps = {
  organizationId: string;
  organizationName: string;
  organizationDescription: string | null;
};

export function OrganizationActions({
  organizationId,
  organizationName,
  organizationDescription,
}: OrganizationActionsProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [isUpdateOpen, setIsUpdateOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const [name, setName] = useState(organizationName);
  const [description, setDescription] = useState(organizationDescription || "");
  const [error, setError] = useState<string | null>(null);

  function handleUpdateSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      const res = await handleUpdateOrganization(organizationId, {
        name,
        description,
      });

      if (!res.success) {
        setError(res.message);
        return;
      }

      setIsUpdateOpen(false);
      router.refresh();
    });
  }

  function handleDeleteConfirm() {
    setError(null);

    startTransition(async () => {
      const res = await handleDeleteOrganization(organizationId);

      if (!res.success) {
        setError(res.message);
        return;
      }

      setIsDeleteOpen(false);
      router.refresh();
    });
  }

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
    >
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            aria-label={`Manage ${organizationName}`}
            variant="ghost"
            size="icon-sm"
            className="h-7 w-7 text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
          >
            <MoreHorizontal
              aria-hidden="true"
              strokeWidth={2}
              className="size-3.5"
            />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuLabel className="text-xs">
            Organization actions
          </DropdownMenuLabel>

          <DropdownMenuItem
            className="text-xs cursor-pointer"
            onSelect={() => setIsUpdateOpen(true)}
          >
            <Pencil
              aria-hidden="true"
              strokeWidth={1.75}
              className="mr-2 size-3.5"
            />
            Update
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            variant="destructive"
            className="text-xs cursor-pointer"
            onSelect={() => setIsDeleteOpen(true)}
          >
            <Trash2
              aria-hidden="true"
              strokeWidth={1.75}
              className="mr-2 size-3.5"
            />
            Delete organization
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {isUpdateOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/85 backdrop-blur-sm p-4"
          onClick={() => setIsUpdateOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-lg space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-1">
              <h2 className="text-base font-medium text-foreground">
                Update organization
              </h2>
              <p className="text-xs text-muted-foreground">
                Edit your organization name and description.
              </p>
            </div>

            <form onSubmit={handleUpdateSubmit} className="space-y-3">
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-muted-foreground">
                  Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="flex h-8 w-full rounded-md border border-border bg-background px-3 text-xs text-foreground outline-none focus:border-primary"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-medium text-muted-foreground">
                  Description
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="flex h-8 w-full rounded-md border border-border bg-background px-3 text-xs text-foreground outline-none focus:border-primary"
                />
              </div>

              {error && <p className="text-[11px] text-destructive">{error}</p>}

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-8 text-xs"
                  onClick={() => setIsUpdateOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={isPending}
                  className="h-8 text-xs"
                >
                  {isPending ? "Saving..." : "Save changes"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isDeleteOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/85 backdrop-blur-sm p-4"
          onClick={() => setIsDeleteOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-lg space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-1">
              <h2 className="text-base font-medium text-foreground">
                Delete organization?
              </h2>
              <p className="text-xs text-muted-foreground">
                Are you sure you want to delete{" "}
                <span className="font-medium text-foreground">
                  {organizationName}
                </span>
                ? This action cannot be undone.
              </p>
            </div>

            {error && <p className="text-[11px] text-destructive">{error}</p>}

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 text-xs"
                onClick={() => setIsDeleteOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                disabled={isPending}
                className="h-8 text-xs"
                onClick={handleDeleteConfirm}
              >
                {isPending ? "Deleting..." : "Delete organization"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
