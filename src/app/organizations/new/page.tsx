"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import PageHeader from "@/components/organization/page-header";
import { handleCreateOrganization } from "@/server/actions/organization.actions";

import { ReactNode } from "react";
import { Label } from "@/components/ui/label";
import ErrorCard from "@/components/organization/error-card";
import { organizationSchema } from "@/schemas/organization.schema";

type FieldProps = {
  id: string;
  label: ReactNode;
  hint: string;
  counter?: string;
  children: ReactNode;
};

function Field({ id, label, hint, counter, children }: FieldProps) {
  return (
    <div className="space-y-2 p-6">
      <div className="flex items-center justify-between">
        <Label htmlFor={id} className="text-xs font-medium">
          {label}
        </Label>
        {counter && (
          <span className="text-xs text-muted-foreground">{counter}</span>
        )}
      </div>
      {children}
      <p className="text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}

export default function NewOrganizationPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    const parsed = organizationSchema.safeParse({ name, description });

    if (!parsed.success) {
      setIsLoading(false);
      setError(parsed.error.issues[0].message);
      return;
    }

    const res = await handleCreateOrganization({ name, description });

    setIsLoading(false);

    if (!res.success) {
      setError(res.message);
      return;
    }

    router.push(`/organizations/${res.data.id}/dashboard`);
    router.refresh();
  }

  return (
    <div className="mx-auto w-full max-w-content px-4 py-8 md:px-6 space-y-6">
      <PageHeader
        eyebrow="Workspace"
        title="Create organization"
        description="Set up a dedicated workspace for your team's forms and members."
      />

      <section className="space-y-3">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-sm font-medium">Organization details</h2>
          <p className="text-xs text-muted-foreground">
            You will be assigned as Admin
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="rounded-lg border">
          <div className="border-b px-6 py-3 text-xs text-muted-foreground">
            General Information
          </div>

          <div className="divide-y">
            {error && <ErrorCard message={error} />}

            <Field
              id="org-name"
              label={
                <>
                  Organization name <span className="text-primary">*</span>
                </>
              }
              counter={`${name.length}/48`}
              hint="This is how your workspace will appear across forms and invitations."
            >
              <Input
                id="org-name"
                maxLength={48}
                required
                placeholder="e.g. Transcendence Studio"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </Field>

            <Field
              id="org-description"
              label="Description"
              counter={`Optional · ${description.length}/140`}
              hint="A short summary to help members identify this workspace."
            >
              <Textarea
                id="org-description"
                rows={3}
                maxLength={140}
                placeholder="Workshop registrations, event check-ins, and team feedback..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="resize-none"
              />
            </Field>
          </div>

          <div className="flex justify-end gap-2 border-t bg-secondary/20 px-6 py-3">
            <Button asChild variant="ghost" size="sm">
              <Link href="/organizations">Cancel</Link>
            </Button>

            <Button type="submit" size="sm" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="size-3.5 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Check strokeWidth={2} className="size-3.5 mr-2" />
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
