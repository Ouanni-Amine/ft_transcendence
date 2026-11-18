"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { handleCreateOrganization } from "@/server/actions/organization.actions";

export default function NewOrganizationPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const trimmedName = name.trim();
  const isValid = trimmedName.length >= 2;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!isValid || isLoading) return;

    setError("");
    setIsLoading(true);

    const res = await handleCreateOrganization({
      name: trimmedName,
      description: description.trim() || undefined,
    });

    setIsLoading(false);

    if (res.success && res.data) {
      router.push(`/organizations/${res.data.id}/dashboard`);
      router.refresh();
    } else {
      setError(res.message || "Failed to create organization");
    }
  }

  return (
    <div className="mx-auto w-full max-w-content space-y-8 px-4 py-8 md:px-6">
      <header className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1.5">
          <span className="font-mono text-micro font-medium text-muted-foreground">
            Workspace
          </span>
          <h1 className="text-2xl font-medium tracking-tight text-foreground md:text-3xl">
            Create organization
          </h1>
          <p className="text-sm text-muted-foreground">
            Set up a dedicated workspace for your team’s forms and members.
          </p>
        </div>
      </header>

      <section aria-labelledby="org-details-heading" className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <h2
            id="org-details-heading"
            className="text-sm font-medium text-foreground"
          >
            Organization details
          </h2>
          <p className="text-xs text-muted-foreground">
            You will be assigned as Admin
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="overflow-hidden rounded-lg border border-border bg-card"
        >
          <div className="border-b border-border px-5 py-3 font-mono text-micro font-medium text-muted-foreground">
            General Information
          </div>

          <div className="divide-y divide-border">
            {error && (
              <div className="p-5">
                <div className="rounded-md border border-destructive/30 bg-destructive/15 p-3 text-center text-xs text-destructive">
                  {error}
                </div>
              </div>
            )}

            <div className="space-y-2.5 p-5">
              <div className="flex items-center justify-between">
                <Label
                  htmlFor="org-name"
                  className="text-xs font-medium text-foreground"
                >
                  Organization name <span className="text-primary">*</span>
                </Label>
                <span className="font-mono text-micro text-muted-foreground">
                  {name.length}/48
                </span>
              </div>
              <Input
                id="org-name"
                type="text"
                maxLength={48}
                required
                placeholder="e.g. Transcendence Studio"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-9 border-border bg-background text-sm placeholder:text-muted-foreground/50 focus-visible:ring-1"
              />
              <p className="text-xs text-muted-foreground">
                This is how your workspace will appear across forms and
                invitations.
              </p>
            </div>

            <div className="space-y-2.5 p-5">
              <div className="flex items-center justify-between">
                <Label
                  htmlFor="org-description"
                  className="text-xs font-medium text-foreground"
                >
                  Description
                </Label>
                <span className="font-mono text-micro text-muted-foreground">
                  Optional · {description.length}/140
                </span>
              </div>
              <Textarea
                id="org-description"
                rows={3}
                maxLength={140}
                placeholder="Workshop registrations, event check-ins, and team feedback..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="resize-none border-border bg-background text-sm placeholder:text-muted-foreground/50 focus-visible:ring-1"
              />
              <p className="text-xs text-muted-foreground">
                A short summary to help members identify this workspace.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-border bg-secondary/20 px-5 py-3.5">
            <Button
              asChild
              type="button"
              variant="ghost"
              size="sm"
              className="h-control px-3 text-dense text-muted-foreground hover:text-foreground"
            >
              <Link href="/organizations">Cancel</Link>
            </Button>

            <Button
              type="submit"
              size="sm"
              disabled={!isValid || isLoading}
              className="h-control px-4 text-dense"
            >
              {isLoading ? (
                <>
                  <Loader2
                    aria-hidden="true"
                    className="mr-1.5 size-3.5 animate-spin"
                  />
                  Creating...
                </>
              ) : (
                <>
                  <Check
                    aria-hidden="true"
                    strokeWidth={2}
                    className="mr-1.5 size-3.5"
                  />
                  Create organization
                </>
              )}
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}
