"use client";

import { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import type { ActionState } from "@/hooks/use-action";
import type { ActionResult } from "@/types/organization.types";
import ErrorCard from "@/components/organization/error-card";

type ActionDialogProps = {
  dialog: ActionState;
  title: string;
  description: string;
  submitLabel: string;
  onAction: () => Promise<ActionResult<unknown>>;
  variant?: "default" | "destructive";
  children?: ReactNode;
};

export default function ActionDialog({
  dialog,
  title,
  description,
  submitLabel,
  onAction,
  variant = "default",
  children,
}: ActionDialogProps) {
  if (!dialog.isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center p-4 bg-background/80 backdrop-blur-sm"
      onClick={dialog.close}
    >
      <form
        noValidate
        className="w-full max-w-md space-y-4 p-6 rounded-lg border bg-card"
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => {
          e.preventDefault();
          dialog.run(onAction);
        }}
      >
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-foreground">{title}</h2>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>

        {children}

        {dialog.error && <ErrorCard message={dialog.error} />}

        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={dialog.close}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            variant={variant}
            disabled={dialog.isPending}
          >
            {submitLabel}
          </Button>
        </div>
      </form>
    </div>
  );
}
